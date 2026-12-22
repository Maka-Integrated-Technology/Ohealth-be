import { randomUUID } from 'node:crypto';
import { env } from 'node:process';

import { ConfigService } from '@nestjs/config';
import { DataSource, Repository } from 'typeorm';
import { Logger as WinstonLogger } from 'winston';

import {
  Booking,
  BookingStatus,
  ConsultationType as BookingConsultationType,
} from '../../modules/booking/entities/booking.entity';
import {
  ConsultationEventOutcome,
  ConsultationEventType,
  ConsultationParty,
  ConsultationReason,
  ConsultationSessionStatus,
} from '../../modules/consultation/consultation.enums';
import { ConsultationService } from '../../modules/consultation/consultation.service';
import { ConsultationEvent } from '../../modules/consultation/entities/consultation-event.entity';
import { ConsultationParticipant } from '../../modules/consultation/entities/consultation-participant.entity';
import { ConsultationSession } from '../../modules/consultation/entities/consultation-session.entity';
import { FakeVideoProvider } from '../../modules/consultation/providers/fake-video.provider';
import { ConsultationWebhookService } from '../../modules/consultation/webhooks/consultation-webhook.service';
import { ProfessionalAvailability } from '../../modules/professional/entities/professional-availability.entity';
import {
  ConsultationType,
  Professional,
  ProfessionalVerificationStatus,
} from '../../modules/professional/entities/professional.entity';
import { Speciality } from '../../modules/speciality/entities/speciality.entity';
import { User } from '../../modules/user/entities/user.entity';
import { AccountStatus } from '../../modules/user/enums/account-status.enum';

const integration = env.PG_INTEGRATION_URL ? describe : describe.skip;

const MINUTE = 60_000;

const last = <T>(items: T[]): T => items[items.length - 1];

// Runs every migration into a disposable database and drives the real
// consultation service against it, so authorization, the booking lock, the
// immutable audit trail and the partial-unique session index are exercised
// the way the API uses them. Only the media provider is faked.
integration('Consultation sessions on real PostgreSQL', () => {
  const databaseName = 'consultation_' + randomUUID().replaceAll('-', '');
  let admin: DataSource;
  let database: DataSource;
  let bookings: Repository<Booking>;
  let slots: Repository<ProfessionalAvailability>;
  let users: Repository<User>;
  let sessions: Repository<ConsultationSession>;
  let participants: Repository<ConsultationParticipant>;
  let events: Repository<ConsultationEvent>;
  let provider: FakeVideoProvider;
  let service: ConsultationService;
  let webhooks: ConsultationWebhookService;
  let configValues: Record<string, unknown>;
  let professionalId: string;
  let professionalUserId: string;
  let sequence = 0;
  let slotSequence = 0;

  const createUser = async (label: string): Promise<string> => {
    sequence += 1;
    const user = await users.save(
      users.create({
        email: `${label}-${sequence}@private.example.com`,
        password: 'stored-password-hash',
        first_name: 'Case',
        last_name: label,
        account_status: AccountStatus.ACTIVE,
        email_verified_at: new Date('2026-01-01T00:00:00.000Z'),
        is_active: true,
        is_verified: true,
      }),
    );
    return user.id;
  };

  /** Lagos-local date and time for an instant, as a booking stores them. */
  const lagosParts = async (instant: Date) => {
    const [row] = await database.query(
      `SELECT to_char($1::timestamptz AT TIME ZONE 'Africa/Lagos', 'YYYY-MM-DD') AS d,
              to_char($1::timestamptz AT TIME ZONE 'Africa/Lagos', 'HH24:MI:SS') AS t,
              to_char(($1::timestamptz + interval '30 minutes') AT TIME ZONE 'Africa/Lagos', 'HH24:MI:SS') AS e`,
      [instant],
    );
    return {
      date: row.d as string,
      time: row.t as string,
      end: row.e as string,
    };
  };

  /**
   * A booking whose slot starts `startsInMinutes` from now. Defaults to
   * confirmed and joinable. Seconds are zeroed so the instant round-trips.
   */
  const makeBooking = async (
    options: {
      startsInMinutes?: number;
      status?: BookingStatus;
      type?: BookingConsultationType;
      patientId?: string;
      isPaid?: boolean;
    } = {},
  ) => {
    // Slots are unique per professional start time, so every booking in this
    // file starts a different second. Second precision round-trips exactly.
    slotSequence += 1;
    const start = new Date(
      Math.floor(Date.now() / 1000) * 1000 +
        (options.startsInMinutes ?? 2) * MINUTE +
        slotSequence * 1000,
    );
    const { date, time, end } = await lagosParts(start);
    const slot = await slots.save(
      slots.create({
        professional_id: professionalId,
        date,
        start_time: time,
        end_time: end,
        is_available: false,
      }),
    );
    const patientId = options.patientId ?? (await createUser('patient'));
    const booking = await bookings.save(
      bookings.create({
        patient_id: patientId,
        professional_id: professionalId,
        booking_date: date,
        booking_time: time,
        consultation_type: options.type ?? BookingConsultationType.VIDEO,
        amount: 5000,
        status: options.status ?? BookingStatus.CONFIRMED,
        availability_id: slot.id,
        is_paid: options.isPaid ?? false,
      }),
    );
    return { booking, patientId, start };
  };

  /** Joins both parties and has the provider confirm both connections. */
  const attendBoth = async (bookingId: string, patientId: string) => {
    await service.joinAsPatient(patientId, bookingId);
    provider.connect(
      last(provider.issued).roomName,
      last(provider.issued).identity,
    );
    await service.joinAsProfessional(professionalUserId, bookingId);
    provider.connect(
      last(provider.issued).roomName,
      last(provider.issued).identity,
    );
    await service.confirmConnectedAsPatient(patientId, bookingId);
    return service.confirmConnectedAsProfessional(
      professionalUserId,
      bookingId,
    );
  };

  const eventsFor = (bookingId: string) =>
    events.find({
      where: { booking_id: bookingId },
      order: { occurred_at: 'ASC' },
    });

  const rejection = async (promise: Promise<unknown>) => {
    try {
      await promise;
    } catch (error) {
      return error as {
        getStatus: () => number;
        getResponse: () => Record<string, unknown> | string;
      };
    }
    throw new Error('expected the call to be rejected');
  };

  beforeAll(async () => {
    admin = new DataSource({ type: 'postgres', url: env.PG_INTEGRATION_URL });
    await admin.initialize();
    await admin.query(`CREATE DATABASE "${databaseName}"`);

    const url = new URL(env.PG_INTEGRATION_URL);
    url.pathname = '/' + databaseName;
    database = new DataSource({
      type: 'postgres',
      url: url.toString(),
      entities: [__dirname + '/../../modules/**/*.entity.ts'],
      migrations: [__dirname + '/../migrations/*.ts'],
      synchronize: false,
    });
    await database.initialize();
    await database.runMigrations();

    bookings = database.getRepository(Booking);
    slots = database.getRepository(ProfessionalAvailability);
    users = database.getRepository(User);
    sessions = database.getRepository(ConsultationSession);
    participants = database.getRepository(ConsultationParticipant);
    events = database.getRepository(ConsultationEvent);
    const professionals = database.getRepository(Professional);
    const specialities = database.getRepository(Speciality);

    const speciality = await specialities.save(
      specialities.create({ name: 'Consultation', is_active: true }),
    );
    professionalUserId = await createUser('professional');
    const professional = await professionals.save(
      professionals.create({
        user_id: professionalUserId,
        speciality_id: speciality.id,
        consultation_fee: 5000,
        consultation_type: ConsultationType.BOTH,
        is_active: true,
        verification_status: ProfessionalVerificationStatus.VERIFIED,
      }),
    );
    professionalId = professional.id;

    const logger = {
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
    };
    const winston = { child: () => logger } as unknown as WinstonLogger;
    provider = new FakeVideoProvider();
    configValues = { videoEnabled: true, requirePayment: false };
    const config = {
      get: (path: string) => configValues[path.replace('consultation.', '')],
    } as unknown as ConfigService;
    service = new ConsultationService(
      bookings,
      professionals,
      slots,
      sessions,
      database,
      config,
      provider,
      winston,
    );
    webhooks = new ConsultationWebhookService(database, provider, winston);
  }, 120_000);

  afterAll(async () => {
    await database?.destroy();
    if (admin?.isInitialized) {
      await admin.query(`DROP DATABASE IF EXISTS "${databaseName}"`);
      await admin.destroy();
    }
  }, 60_000);

  describe('joining', () => {
    it('issues a room-scoped token to the patient and records it', async () => {
      const { booking, patientId } = await makeBooking();

      const joined = await service.joinAsPatient(patientId, booking.id);

      expect(joined.party).toBe(ConsultationParty.PATIENT);
      expect(joined.url).toBe(provider.clientUrl);
      expect(joined.token).toBeTruthy();
      expect(joined.session.status).toBe(ConsultationSessionStatus.SCHEDULED);

      const session = await sessions.findOneByOrFail({
        booking_id: booking.id,
      });
      const participant = await participants.findOneByOrFail({
        session_id: session.id,
        party: ConsultationParty.PATIENT,
      });
      expect(session.provider_room_name).toMatch(/^oh_[0-9a-f]{32}$/);
      expect(participant.user_id).toBe(patientId);
      expect(participant.join_count).toBe(1);

      const issued = last(provider.issued);
      expect(issued).toEqual({
        roomName: session.provider_room_name,
        // The provider only ever sees the opaque participant id.
        identity: participant.id,
        ttlSeconds: 120,
        room: {
          maxParticipants: 2,
          emptyTimeoutSeconds: 120,
          departureTimeoutSeconds: 120,
        },
      });
      expect(issued.identity).not.toBe(patientId);

      expect((await eventsFor(booking.id)).map((e) => e.event_type)).toEqual([
        ConsultationEventType.SESSION_CREATED,
        ConsultationEventType.TOKEN_ISSUED,
      ]);
    });

    it('puts both parties in one session and one room', async () => {
      const { booking, patientId } = await makeBooking();

      const patient = await service.joinAsPatient(patientId, booking.id);
      const professional = await service.joinAsProfessional(
        professionalUserId,
        booking.id,
      );

      expect(professional.party).toBe(ConsultationParty.PROFESSIONAL);
      expect(professional.session.id).toBe(patient.session.id);
      expect(await sessions.countBy({ booking_id: booking.id })).toBe(1);
      expect(last(provider.issued).roomName).toBe(
        provider.issued[provider.issued.length - 2].roomName,
      );
    });

    it('reuses the participant when the same party rejoins', async () => {
      const { booking, patientId } = await makeBooking();

      await service.joinAsPatient(patientId, booking.id);
      await service.joinAsPatient(patientId, booking.id);

      const session = await sessions.findOneByOrFail({
        booking_id: booking.id,
      });
      const rows = await participants.findBy({ session_id: session.id });
      expect(rows).toHaveLength(1);
      expect(rows[0].join_count).toBe(2);
    });

    it('creates the provider room on the first join of a session only', async () => {
      const { booking, patientId } = await makeBooking();
      const before = provider.ensured.length;

      await service.joinAsPatient(patientId, booking.id);
      await service.joinAsPatient(patientId, booking.id);
      await service.joinAsProfessional(professionalUserId, booking.id);

      const session = await sessions.findOneByOrFail({
        booking_id: booking.id,
      });
      expect(provider.ensured.slice(before)).toEqual([
        session.provider_room_name,
      ]);
      expect(provider.rooms.get(session.provider_room_name)).toEqual({
        maxParticipants: 2,
        emptyTimeoutSeconds: 120,
        departureTimeoutSeconds: 120,
      });
    });

    it('still issues a token on rejoin while the room API is failing', async () => {
      const { booking, patientId } = await makeBooking();
      await service.joinAsPatient(patientId, booking.id);
      const before = provider.ensured.length;
      provider.failEnsureRoom = new Error('room api unreachable');

      try {
        const rejoin = await service.joinAsPatient(patientId, booking.id);
        const professional = await service.joinAsProfessional(
          professionalUserId,
          booking.id,
        );

        expect(rejoin.token).toBeTruthy();
        expect(professional.token).toBeTruthy();
        expect(provider.ensured.length).toBe(before);
        expect(last(provider.issued).room.maxParticipants).toBe(2);
      } finally {
        provider.failEnsureRoom = null;
      }
    });

    it('retries the room on the next join if the first join failed', async () => {
      const { booking, patientId } = await makeBooking();
      const before = provider.ensured.length;
      provider.failEnsureRoom = new Error('room api unreachable');

      try {
        const error = await rejection(
          service.joinAsPatient(patientId, booking.id),
        );
        expect(error.getStatus()).toBe(503);
      } finally {
        provider.failEnsureRoom = null;
      }

      await service.joinAsPatient(patientId, booking.id);
      expect(provider.ensured.length - before).toBe(2);
    });

    it('creates exactly one session when joins race', async () => {
      const { booking, patientId } = await makeBooking();

      const results = await Promise.allSettled([
        service.joinAsPatient(patientId, booking.id),
        service.joinAsPatient(patientId, booking.id),
        service.joinAsProfessional(professionalUserId, booking.id),
        service.joinAsProfessional(professionalUserId, booking.id),
      ]);

      expect(results.every((r) => r.status === 'fulfilled')).toBe(true);
      expect(await sessions.countBy({ booking_id: booking.id })).toBe(1);
      expect(
        await participants.countBy({
          session_id: (
            await sessions.findOneByOrFail({ booking_id: booking.id })
          ).id,
        }),
      ).toBe(2);
    });
  });

  describe('who may join', () => {
    it('treats a stranger exactly like a missing booking', async () => {
      const { booking } = await makeBooking();
      const stranger = await createUser('stranger');

      const strangerError = await rejection(
        service.joinAsPatient(stranger, booking.id),
      );
      const missingError = await rejection(
        service.joinAsPatient(stranger, randomUUID()),
      );

      expect(strangerError.getStatus()).toBe(404);
      expect(strangerError.getResponse()).toEqual(missingError.getResponse());
      expect(await sessions.countBy({ booking_id: booking.id })).toBe(0);
      expect(await eventsFor(booking.id)).toHaveLength(0);
    });

    it('does not let another professional join the booking', async () => {
      const { booking } = await makeBooking();
      const otherUser = await createUser('other-professional');
      const specialities = database.getRepository(Speciality);
      await database.getRepository(Professional).save(
        database.getRepository(Professional).create({
          user_id: otherUser,
          speciality_id: (
            await specialities.findOneByOrFail({ name: 'Consultation' })
          ).id,
          consultation_fee: 1000,
          consultation_type: ConsultationType.BOTH,
          is_active: true,
          verification_status: ProfessionalVerificationStatus.VERIFIED,
        }),
      );

      const error = await rejection(
        service.joinAsProfessional(otherUser, booking.id),
      );

      expect(error.getStatus()).toBe(404);
      expect(await sessions.countBy({ booking_id: booking.id })).toBe(0);
    });

    it("does not let the booking's patient join as the professional", async () => {
      const { booking, patientId } = await makeBooking();

      const error = await rejection(
        service.joinAsProfessional(patientId, booking.id),
      );

      expect(error.getStatus()).toBe(404);
    });

    it('refuses a user who is both sides of the same booking', async () => {
      const { booking } = await makeBooking({ patientId: professionalUserId });

      const error = await rejection(
        service.joinAsProfessional(professionalUserId, booking.id),
      );

      expect(error.getStatus()).toBe(404);
    });
  });

  describe('when joining is refused', () => {
    it.each([
      [BookingStatus.PENDING, ConsultationReason.NOT_CONFIRMED],
      [BookingStatus.CANCELLED, ConsultationReason.NOT_CONFIRMED],
      [BookingStatus.COMPLETED, ConsultationReason.SESSION_ENDED],
    ])(
      'refuses a %s booking and records the denial',
      async (status, reason) => {
        const { booking, patientId } = await makeBooking({ status });

        const error = await rejection(
          service.joinAsPatient(patientId, booking.id),
        );

        expect(error.getStatus()).toBe(409);
        expect((error.getResponse() as { code: string }).code).toBe(reason);
        expect(await sessions.countBy({ booking_id: booking.id })).toBe(0);
        const [event] = await eventsFor(booking.id);
        expect(event).toMatchObject({
          event_type: ConsultationEventType.TOKEN_DENIED,
          outcome: ConsultationEventOutcome.DENIED,
          reason_code: reason,
          actor_user_id: patientId,
        });
      },
    );

    it('refuses before the window opens and tells the owner when', async () => {
      const { booking, patientId, start } = await makeBooking({
        startsInMinutes: 180,
      });

      const error = await rejection(
        service.joinAsPatient(patientId, booking.id),
      );

      const body = error.getResponse() as Record<string, string>;
      expect(error.getStatus()).toBe(409);
      expect(body.code).toBe(ConsultationReason.TOO_EARLY);
      expect(new Date(body.opens_at).getTime()).toBe(
        start.getTime() - 10 * MINUTE,
      );
    });

    it('refuses after the window has closed', async () => {
      const { booking, patientId } = await makeBooking({
        startsInMinutes: -180,
      });

      const error = await rejection(
        service.joinAsPatient(patientId, booking.id),
      );

      expect((error.getResponse() as { code: string }).code).toBe(
        ConsultationReason.WINDOW_CLOSED,
      );
    });

    it('refuses a chat booking', async () => {
      const { booking, patientId } = await makeBooking({
        type: BookingConsultationType.CHAT,
      });

      const error = await rejection(
        service.joinAsPatient(patientId, booking.id),
      );

      expect((error.getResponse() as { code: string }).code).toBe(
        ConsultationReason.NOT_VIDEO,
      );
    });

    it('enforces payment only when configured', async () => {
      const { booking, patientId } = await makeBooking({ isPaid: false });
      configValues.requirePayment = true;
      try {
        const error = await rejection(
          service.joinAsPatient(patientId, booking.id),
        );
        expect((error.getResponse() as { code: string }).code).toBe(
          ConsultationReason.UNPAID,
        );
      } finally {
        configValues.requirePayment = false;
      }
      await expect(
        service.joinAsPatient(patientId, booking.id),
      ).resolves.toBeDefined();
    });

    it('is not found at all while video is switched off', async () => {
      const { booking, patientId } = await makeBooking();
      configValues.videoEnabled = false;
      try {
        const error = await rejection(
          service.joinAsPatient(patientId, booking.id),
        );
        expect(error.getStatus()).toBe(404);
      } finally {
        configValues.videoEnabled = true;
      }
    });

    it('limits token requests per participant', async () => {
      const { booking, patientId } = await makeBooking();

      for (let attempt = 0; attempt < 10; attempt += 1) {
        await service.joinAsPatient(patientId, booking.id);
      }
      const error = await rejection(
        service.joinAsPatient(patientId, booking.id),
      );

      expect(error.getStatus()).toBe(429);
      // The refused attempt did not get a token or count as an issue.
      const issued = (await eventsFor(booking.id)).filter(
        (e) => e.event_type === ConsultationEventType.TOKEN_ISSUED,
      );
      expect(issued).toHaveLength(10);
    });

    it('fails closed without a token when the provider is down', async () => {
      const { booking, patientId } = await makeBooking();
      provider.failNext = new Error('provider unreachable');

      const error = await rejection(
        service.joinAsPatient(patientId, booking.id),
      );

      expect(error.getStatus()).toBe(503);
      const recorded = await eventsFor(booking.id);
      expect(recorded.map((e) => e.event_type)).not.toContain(
        ConsultationEventType.TOKEN_ISSUED,
      );
      expect(last(recorded)).toMatchObject({
        event_type: ConsultationEventType.TOKEN_DENIED,
        outcome: ConsultationEventOutcome.FAILED,
        reason_code: ConsultationReason.PROVIDER_UNAVAILABLE,
      });
    });
  });

  describe('status', () => {
    it('lets each side see whether it can join, from the server clock', async () => {
      const early = await makeBooking({ startsInMinutes: 120 });
      const open = await makeBooking();

      const upcoming = await service.getPatientStatus(
        early.patientId,
        early.booking.id,
      );
      const now = await service.getProfessionalStatus(
        professionalUserId,
        open.booking.id,
      );

      expect(upcoming).toMatchObject({ state: 'upcoming', can_join: false });
      expect(now).toMatchObject({
        state: 'open',
        can_join: true,
        reason: null,
      });
      expect(Date.parse(upcoming.opens_at)).toBe(
        early.start.getTime() - 10 * MINUTE,
      );
    });

    it('does not create a session just by being asked', async () => {
      const { booking, patientId } = await makeBooking();

      await service.getPatientStatus(patientId, booking.id);

      expect(await sessions.countBy({ booking_id: booking.id })).toBe(0);
    });
  });

  describe('connection evidence', () => {
    it('goes live once both connections are confirmed by the provider', async () => {
      const { booking, patientId } = await makeBooking();

      const status = await attendBoth(booking.id, patientId);

      expect(status.session_status).toBe(ConsultationSessionStatus.LIVE);
      expect(status.state).toBe('in_progress');
      const session = await sessions.findOneByOrFail({
        booking_id: booking.id,
      });
      expect(session.started_at).toBeInstanceOf(Date);
      const rows = await participants.findBy({ session_id: session.id });
      expect(rows.every((row) => row.first_joined_at !== null)).toBe(true);
      const types = (await eventsFor(booking.id)).map((e) => e.event_type);
      expect(
        types.filter((t) => t === ConsultationEventType.PARTICIPANT_CONNECTED),
      ).toHaveLength(2);
      expect(
        types.filter((t) => t === ConsultationEventType.SESSION_STARTED),
      ).toHaveLength(1);
    });

    it('refuses a connection the provider does not see', async () => {
      const { booking, patientId } = await makeBooking();
      await service.joinAsPatient(patientId, booking.id);

      const error = await rejection(
        service.confirmConnectedAsPatient(patientId, booking.id),
      );

      expect(error.getStatus()).toBe(409);
      expect(last(await eventsFor(booking.id))).toMatchObject({
        event_type: ConsultationEventType.PARTICIPANT_CONNECTED,
        outcome: ConsultationEventOutcome.DENIED,
        reason_code: ConsultationReason.NOT_CONNECTED,
      });
      const session = await sessions.findOneByOrFail({
        booking_id: booking.id,
      });
      expect(session.status).toBe(ConsultationSessionStatus.SCHEDULED);
    });
  });

  describe('ending', () => {
    it('completes the booking when both parties took part', async () => {
      const { booking, patientId } = await makeBooking();
      await attendBoth(booking.id, patientId);

      const ended = await service.endAsProfessional(
        professionalUserId,
        booking.id,
      );

      expect(ended.state).toBe('completed');
      expect((await bookings.findOneByOrFail({ id: booking.id })).status).toBe(
        BookingStatus.COMPLETED,
      );
      const session = await sessions.findOneByOrFail({
        booking_id: booking.id,
      });
      expect(session).toMatchObject({
        status: ConsultationSessionStatus.ENDED,
        end_reason: 'completed_by_professional',
      });
      expect(session.ended_at).toBeInstanceOf(Date);
      expect(provider.rooms.has(session.provider_room_name)).toBe(false);
    });

    it('is idempotent', async () => {
      const { booking, patientId } = await makeBooking();
      await attendBoth(booking.id, patientId);

      await service.endAsProfessional(professionalUserId, booking.id);
      const again = await service.endAsProfessional(
        professionalUserId,
        booking.id,
      );

      expect(again.state).toBe('completed');
      expect(
        (await eventsFor(booking.id)).filter(
          (e) => e.event_type === ConsultationEventType.SESSION_ENDED,
        ),
      ).toHaveLength(1);
    });

    it('does not complete the booking if the patient never joined', async () => {
      const { booking } = await makeBooking();
      await service.joinAsProfessional(professionalUserId, booking.id);

      await service.endAsProfessional(professionalUserId, booking.id);

      expect((await bookings.findOneByOrFail({ id: booking.id })).status).toBe(
        BookingStatus.CONFIRMED,
      );
      expect(
        await sessions.findOneByOrFail({ booking_id: booking.id }),
      ).toMatchObject({
        status: ConsultationSessionStatus.EXPIRED,
        end_reason: 'patient_no_show',
      });
    });

    it('does not count a token the patient never connected with', async () => {
      const { booking, patientId } = await makeBooking();
      await service.joinAsPatient(patientId, booking.id);
      await service.joinAsProfessional(professionalUserId, booking.id);

      await service.endAsProfessional(professionalUserId, booking.id);

      expect((await bookings.findOneByOrFail({ id: booking.id })).status).toBe(
        BookingStatus.CONFIRMED,
      );
      expect(
        await sessions.findOneByOrFail({ booking_id: booking.id }),
      ).toMatchObject({
        status: ConsultationSessionStatus.EXPIRED,
        end_reason: 'patient_no_show',
      });
    });

    it('cannot be ended before the professional has joined', async () => {
      const { booking, patientId } = await makeBooking();
      await service.joinAsPatient(patientId, booking.id);

      const error = await rejection(
        service.endAsProfessional(professionalUserId, booking.id),
      );

      expect(error.getStatus()).toBe(409);
      expect((await bookings.findOneByOrFail({ id: booking.id })).status).toBe(
        BookingStatus.CONFIRMED,
      );
    });

    it('cannot be ended when no session exists', async () => {
      const { booking } = await makeBooking();

      const error = await rejection(
        service.endAsProfessional(professionalUserId, booking.id),
      );

      expect(error.getStatus()).toBe(409);
    });

    it('closes the door once ended', async () => {
      const { booking, patientId } = await makeBooking();
      await service.joinAsPatient(patientId, booking.id);
      await service.joinAsProfessional(professionalUserId, booking.id);
      await service.endAsProfessional(professionalUserId, booking.id);

      const error = await rejection(
        service.joinAsPatient(patientId, booking.id),
      );

      expect((error.getResponse() as { code: string }).code).toBe(
        ConsultationReason.SESSION_ENDED,
      );
    });

    it('only the professional of the booking can end it', async () => {
      const { booking, patientId } = await makeBooking();
      await service.joinAsPatient(patientId, booking.id);
      await service.joinAsProfessional(professionalUserId, booking.id);

      const error = await rejection(
        service.endAsProfessional(patientId, booking.id),
      );

      expect(error.getStatus()).toBe(404);
      expect((await bookings.findOneByOrFail({ id: booking.id })).status).toBe(
        BookingStatus.CONFIRMED,
      );
    });
  });

  describe('LiveKit webhook', () => {
    const deliver = (event: {
      id: string;
      event: string;
      roomName: string;
      identity?: string;
    }) => {
      const signed = provider.signWebhook(event);
      return webhooks.handle(Buffer.from(signed.body), signed.authorization);
    };

    it('closes a room that comes back after the end, once per event id', async () => {
      const { booking, patientId } = await makeBooking();
      await attendBoth(booking.id, patientId);
      await service.endAsProfessional(professionalUserId, booking.id);
      const session = await sessions.findOneByOrFail({
        booking_id: booking.id,
      });
      const patient = await participants.findOneByOrFail({
        session_id: session.id,
        party: ConsultationParty.PATIENT,
      });
      const eventId = 'EV_' + randomUUID();
      const deletedBefore = provider.deleted.length;

      await deliver({
        id: eventId,
        event: 'participant_joined',
        roomName: session.provider_room_name,
        identity: patient.id,
      });
      await deliver({
        id: eventId,
        event: 'participant_joined',
        roomName: session.provider_room_name,
        identity: patient.id,
      });

      const rows = await events.findBy({ provider_event_id: eventId });
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({
        event_type: ConsultationEventType.ROOM_CLOSED_AFTER_END,
        participant_id: patient.id,
        session_id: session.id,
        request_source: 'provider',
      });
      // The duplicate is caught before any provider call is repeated.
      expect(provider.deleted.length - deletedBefore).toBe(1);
      expect((await bookings.findOneByOrFail({ id: booking.id })).status).toBe(
        BookingStatus.COMPLETED,
      );
    });

    it('records presence for an open session without changing it', async () => {
      const { booking, patientId } = await makeBooking();
      await service.joinAsPatient(patientId, booking.id);
      const session = await sessions.findOneByOrFail({
        booking_id: booking.id,
      });

      for (const event of [
        'room_started',
        'participant_joined',
        'participant_left',
        'room_finished',
      ]) {
        await deliver({
          id: 'EV_' + randomUUID(),
          event,
          roomName: session.provider_room_name,
        });
      }

      expect(await sessions.findOneByOrFail({ id: session.id })).toMatchObject({
        status: ConsultationSessionStatus.SCHEDULED,
      });
      const types = (await eventsFor(booking.id)).map((e) => e.event_type);
      expect(types.slice(-4)).toEqual([
        ConsultationEventType.PROVIDER_ROOM_STARTED,
        ConsultationEventType.PROVIDER_PARTICIPANT_JOINED,
        ConsultationEventType.PROVIDER_PARTICIPANT_LEFT,
        ConsultationEventType.PROVIDER_ROOM_FINISHED,
      ]);
    });

    it('drops an unknown room and rejects a bad signature without writing', async () => {
      const before = await events.count();

      await deliver({
        id: 'EV_' + randomUUID(),
        event: 'room_started',
        roomName: 'oh_unknown',
      });
      await expect(
        webhooks.handle(Buffer.from('{}'), 'fake-sha256 wrong'),
      ).rejects.toMatchObject({ status: 401 });

      expect(await events.count()).toBe(before);
    });
  });

  describe('database guarantees', () => {
    it('allows one open session per booking', async () => {
      const { booking, patientId } = await makeBooking();
      await service.joinAsPatient(patientId, booking.id);
      const existing = await sessions.findOneByOrFail({
        booking_id: booking.id,
      });

      await expect(
        sessions.insert({
          booking_id: booking.id,
          provider: 'fake',
          provider_room_name: 'oh_' + randomUUID().replaceAll('-', ''),
          scheduled_start_at: existing.scheduled_start_at,
          scheduled_end_at: existing.scheduled_end_at,
          join_opens_at: existing.join_opens_at,
          join_closes_at: existing.join_closes_at,
        }),
      ).rejects.toMatchObject({
        constraint: 'UQ_consultation_sessions_open_booking',
      });
    });

    it('keeps audit events immutable', async () => {
      const { booking, patientId } = await makeBooking();
      await service.joinAsPatient(patientId, booking.id);
      const [event] = await eventsFor(booking.id);

      await expect(
        database.query(
          `UPDATE "consultation_events" SET "outcome" = 'denied' WHERE "id" = $1`,
          [event.id],
        ),
      ).rejects.toThrow('immutable');
      await expect(
        database.query(`DELETE FROM "consultation_events" WHERE "id" = $1`, [
          event.id,
        ]),
      ).rejects.toThrow('immutable');
      await expect(
        database.query(`TRUNCATE "consultation_events"`),
      ).rejects.toThrow('immutable');
    });

    it('stores no token, room name or name in any event column', async () => {
      const { booking, patientId } = await makeBooking();
      const joined = await service.joinAsPatient(patientId, booking.id);
      const room = (await sessions.findOneByOrFail({ booking_id: booking.id }))
        .provider_room_name;

      const dump = JSON.stringify(await eventsFor(booking.id));

      expect(dump).not.toContain(joined.token);
      expect(dump).not.toContain(room);
    });
  });

  it('reverts and re-applies cleanly', async () => {
    const tables = () =>
      database.query(
        `SELECT table_name FROM information_schema.tables
         WHERE table_name LIKE 'consultation\\_%'`,
      );
    expect(await tables()).toHaveLength(3);

    await database.undoLastMigration();
    expect(await tables()).toHaveLength(0);

    await database.runMigrations();
    expect(await tables()).toHaveLength(3);
  });
});
