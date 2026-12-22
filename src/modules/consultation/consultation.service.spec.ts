import { randomUUID } from 'crypto';

import {
  HttpException,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource, FindOperator, Repository } from 'typeorm';
import { Logger } from 'winston';

import {
  Booking,
  BookingStatus,
  ConsultationType,
} from '../booking/entities/booking.entity';
import { ProfessionalAvailability } from '../professional/entities/professional-availability.entity';
import { Professional } from '../professional/entities/professional.entity';

import {
  CONSULTATION_MAX_PARTICIPANTS,
  CONSULTATION_TOKEN_TTL_SECONDS,
} from './consultation.constants';
import {
  ConsultationEventOutcome,
  ConsultationEventType,
  ConsultationParty,
  ConsultationReason,
  ConsultationSessionStatus,
} from './consultation.enums';
import { ConsultationService } from './consultation.service';
import { ConsultationEvent } from './entities/consultation-event.entity';
import { ConsultationParticipant } from './entities/consultation-participant.entity';
import { ConsultationSession } from './entities/consultation-session.entity';
import { FakeVideoProvider } from './providers/fake-video.provider';
import { ConsultationWebhookService } from './webhooks/consultation-webhook.service';

/*
 * Drives the real service against an in-memory stand-in for TypeORM, so the
 * authorization, lifecycle and audit rules run without PostgreSQL. Row locks,
 * constraints and triggers are covered by the PostgreSQL integration spec.
 */

type Row = Record<string, unknown> & { id: string };
type Entity = abstract new (...args: never[]) => unknown;

const MINUTE = 60_000;

function matches(value: unknown, condition: unknown): boolean {
  if (condition instanceof FindOperator) {
    const operator = condition as FindOperator<unknown>;
    switch (operator.type) {
      case 'moreThan':
        return (
          value !== null &&
          value !== undefined &&
          (value as number | Date) > (operator.value as number | Date)
        );
      case 'isNull':
        return value === null || value === undefined;
      case 'not':
        return !matches(value, operator.value);
      default:
        throw new Error(`unsupported operator ${operator.type}`);
    }
  }
  return value === condition;
}

class MemoryStore {
  readonly tables = new Map<Entity, Row[]>();
  private tick = 0;

  rows<T>(entity: Entity): Array<T & Row> {
    if (!this.tables.has(entity)) this.tables.set(entity, []);
    return this.tables.get(entity) as Array<T & Row>;
  }

  where(entity: Entity, where: Record<string, unknown> = {}): Row[] {
    return this.rows<Row>(entity).filter((row) =>
      Object.entries(where).every(([key, condition]) =>
        matches(row[key], condition),
      ),
    );
  }

  readonly manager = {
    query: (sql: string) =>
      Promise.resolve(sql.includes('FOR UPDATE') ? [] : this.windowRows()),
    create: (_entity: Entity, data: Record<string, unknown>) => ({ ...data }),
    save: (entity: Entity, data: Row) => {
      const rows = this.rows<Row>(entity);
      // Mirrors UQ_consultation_events_provider_event_id.
      if (
        data.provider_event_id &&
        rows.some((row) => row.provider_event_id === data.provider_event_id)
      ) {
        return Promise.reject(
          Object.assign(new Error('duplicate'), { code: '23505' }),
        );
      }
      if (!data.id) {
        this.tick += 1;
        Object.assign(data, {
          id: randomUUID(),
          created_at: new Date(Date.now() + this.tick),
          occurred_at: new Date(),
        });
      }
      const index = rows.findIndex((row) => row.id === data.id);
      const stored = { ...data };
      if (index >= 0) rows[index] = stored;
      else rows.push(stored);
      return Promise.resolve({ ...stored });
    },
    findOne: (
      entity: Entity,
      options: {
        where: Record<string, unknown>;
        order?: Record<string, 'DESC'>;
      },
    ) => {
      let found = this.where(entity, options.where);
      if (options.order?.created_at === 'DESC') {
        found = [...found].sort(
          (a, b) =>
            (b.created_at as Date).getTime() - (a.created_at as Date).getTime(),
        );
      }
      return Promise.resolve(found[0] ? { ...found[0] } : null);
    },
    findOneOrFail: async (
      entity: Entity,
      options: { where: Record<string, unknown> },
    ) => {
      const found = await this.manager.findOne(entity, options);
      if (!found) throw new Error('not found');
      return found;
    },
    find: (entity: Entity, options: { where: Record<string, unknown> }) =>
      Promise.resolve(this.where(entity, options.where).map((r) => ({ ...r }))),
    count: (entity: Entity, options: { where: Record<string, unknown> }) =>
      Promise.resolve(this.where(entity, options.where).length),
    increment: (
      entity: Entity,
      where: Record<string, unknown>,
      column: string,
      by: number,
    ) => {
      for (const row of this.where(entity, where)) {
        row[column] = (row[column] as number) + by;
      }
      return Promise.resolve();
    },
    update: (
      entity: Entity,
      where: Record<string, unknown>,
      patch: Record<string, unknown>,
    ) => {
      const found = this.where(entity, where);
      for (const row of found) Object.assign(row, patch);
      return Promise.resolve({ affected: found.length });
    },
  };

  /** Slot start for resolveWindow; the slot lasts 30 minutes. */
  slotStart = new Date();

  private windowRows() {
    return [
      {
        starts_at: this.slotStart,
        ends_at: new Date(this.slotStart.getTime() + 30 * MINUTE),
      },
    ];
  }

  repository(entity: Entity) {
    return {
      findOne: (options: { where: Record<string, unknown> }) =>
        this.manager.findOne(entity, options),
      findOneOrFail: (options: { where: Record<string, unknown> }) =>
        this.manager.findOneOrFail(entity, options),
    };
  }
}

describe('ConsultationService', () => {
  const PATIENT = 'patient-user';
  const PRO_USER = 'professional-user';
  const PRO_ID = 'professional-row';
  const OTHER_PRO_USER = 'other-professional-user';

  let store: MemoryStore;
  let provider: FakeVideoProvider;
  let service: ConsultationService;
  let logger: { info: jest.Mock; warn: jest.Mock; error: jest.Mock };
  let dataSource: DataSource;

  const booking = (overrides: Partial<Booking> = {}): Booking => {
    const row = {
      id: randomUUID(),
      patient_id: PATIENT,
      professional_id: PRO_ID,
      booking_date: '2026-12-12',
      booking_time: '10:00',
      consultation_type: ConsultationType.VIDEO,
      status: BookingStatus.CONFIRMED,
      is_paid: false,
      availability_id: null,
      ...overrides,
    };
    store.rows<Row>(Booking).push(row as unknown as Row);
    return row as unknown as Booking;
  };

  const error = async (promise: Promise<unknown>): Promise<HttpException> => {
    try {
      await promise;
    } catch (caught) {
      return caught as HttpException;
    }
    throw new Error('expected a rejection');
  };
  const code = (e: HttpException) =>
    (e.getResponse() as { code?: string }).code;

  const session = (bookingId: string) =>
    store.where(ConsultationSession, {
      booking_id: bookingId,
    })[0] as unknown as ConsultationSession | undefined;
  const participant = (bookingId: string, party: ConsultationParty) =>
    store.where(ConsultationParticipant, {
      session_id: session(bookingId)?.id,
      party,
    })[0] as unknown as ConsultationParticipant;
  const events = (bookingId: string) =>
    store.where(ConsultationEvent, {
      booking_id: bookingId,
    }) as unknown as ConsultationEvent[];
  const lastEvent = (bookingId: string) => {
    const all = events(bookingId);
    return all[all.length - 1];
  };
  const bookingStatus = (id: string) =>
    store.where(Booking, { id })[0].status as BookingStatus;

  /** The provider sees the last issued identity in its room. */
  const connectLastToken = () => {
    const issued = provider.issued[provider.issued.length - 1];
    provider.connect(issued.roomName, issued.identity);
  };

  beforeEach(() => {
    store = new MemoryStore();
    store.slotStart = new Date(Date.now() + 2 * MINUTE);
    store
      .rows<Row>(Professional)
      .push(
        { id: PRO_ID, user_id: PRO_USER },
        { id: 'other-professional-row', user_id: OTHER_PRO_USER },
      );
    provider = new FakeVideoProvider();
    logger = { info: jest.fn(), warn: jest.fn(), error: jest.fn() };
    dataSource = {
      manager: store.manager,
      query: store.manager.query,
      transaction: (work: (manager: unknown) => Promise<unknown>) =>
        work(store.manager),
    } as unknown as DataSource;
    const config = {
      get: (path: string) =>
        (
          ({ videoEnabled: true, requirePayment: false }) as Record<
            string,
            boolean
          >
        )[path.replace('consultation.', '')],
    } as unknown as ConfigService;
    service = new ConsultationService(
      store.repository(Booking) as unknown as Repository<Booking>,
      store.repository(Professional) as unknown as Repository<Professional>,
      store.repository(
        ProfessionalAvailability,
      ) as unknown as Repository<ProfessionalAvailability>,
      {} as Repository<ConsultationSession>,
      dataSource,
      config,
      provider,
      { child: () => logger } as unknown as Logger,
    );
  });

  describe('who may join', () => {
    it('lets the patient join with an opaque, short-lived token', async () => {
      const b = booking();

      const joined = await service.joinAsPatient(PATIENT, b.id);

      expect(joined.party).toBe(ConsultationParty.PATIENT);
      const issued = provider.issued[0];
      expect(issued.identity).toBe(participant(b.id, joined.party).id);
      expect(issued.identity).not.toBe(PATIENT);
      expect(issued.ttlSeconds).toBe(CONSULTATION_TOKEN_TTL_SECONDS);
      expect(issued.ttlSeconds).toBeLessThanOrEqual(120);
      expect(issued.room.maxParticipants).toBe(CONSULTATION_MAX_PARTICIPANTS);
    });

    it('lets the professional of the booking join', async () => {
      const b = booking();

      const joined = await service.joinAsProfessional(PRO_USER, b.id);

      expect(joined.party).toBe(ConsultationParty.PROFESSIONAL);
    });

    it.each([
      [
        'a stranger as patient',
        (id: string) => service.joinAsPatient('stranger', id),
      ],
      [
        'another professional',
        (id: string) => service.joinAsProfessional(OTHER_PRO_USER, id),
      ],
      [
        "the booking's patient as professional",
        (id: string) => service.joinAsProfessional(PATIENT, id),
      ],
    ])('returns 404 to %s, with no audit row', async (_label, join) => {
      const b = booking();

      const e = await error(join(b.id));

      expect(e.getStatus()).toBe(404);
      expect(events(b.id)).toHaveLength(0);
      expect(provider.issued).toHaveLength(0);
    });

    it('refuses a missing booking the same way as a foreign one', async () => {
      const e = await error(service.joinAsPatient(PATIENT, randomUUID()));

      expect(e.getStatus()).toBe(404);
    });

    it.each([
      [{ status: BookingStatus.PENDING }, ConsultationReason.NOT_CONFIRMED],
      [{ status: BookingStatus.CANCELLED }, ConsultationReason.NOT_CONFIRMED],
      [{ status: BookingStatus.COMPLETED }, ConsultationReason.SESSION_ENDED],
      [
        { consultation_type: ConsultationType.CHAT },
        ConsultationReason.NOT_VIDEO,
      ],
    ])(
      'refuses booking %o with %s and records it',
      async (overrides, reason) => {
        const b = booking(overrides as Partial<Booking>);

        const e = await error(service.joinAsPatient(PATIENT, b.id));

        expect(e.getStatus()).toBe(409);
        expect(code(e)).toBe(reason);
        expect(events(b.id)).toEqual([
          expect.objectContaining({
            event_type: ConsultationEventType.TOKEN_DENIED,
            reason_code: reason,
          }),
        ]);
        expect(provider.issued).toHaveLength(0);
      },
    );

    it.each([
      [60 * MINUTE, ConsultationReason.TOO_EARLY],
      [-120 * MINUTE, ConsultationReason.WINDOW_CLOSED],
    ])(
      'refuses a slot starting %d ms from now (%s)',
      async (offset, reason) => {
        store.slotStart = new Date(Date.now() + offset);
        const b = booking();

        const e = await error(service.joinAsProfessional(PRO_USER, b.id));

        expect(code(e)).toBe(reason);
        expect(provider.issued).toHaveLength(0);
      },
    );
  });

  describe('first join and rejoin', () => {
    it('creates the provider room on the first join only', async () => {
      const b = booking();

      await service.joinAsPatient(PATIENT, b.id);
      await service.joinAsPatient(PATIENT, b.id);
      await service.joinAsProfessional(PRO_USER, b.id);

      expect(provider.ensured).toEqual([session(b.id)?.provider_room_name]);
      expect(participant(b.id, ConsultationParty.PATIENT).join_count).toBe(2);
    });

    it('fails closed when the room cannot be created on the first join', async () => {
      const b = booking();
      provider.failEnsureRoom = new Error('room api down');

      const e = await error(service.joinAsPatient(PATIENT, b.id));

      expect(e.getStatus()).toBe(503);
      expect(provider.issued).toHaveLength(0);
    });

    it('still issues a rejoin token while the room API is down', async () => {
      const b = booking();
      await service.joinAsPatient(PATIENT, b.id);
      provider.failEnsureRoom = new Error('room api down');

      const rejoin = await service.joinAsPatient(PATIENT, b.id);

      expect(rejoin.token).toBeTruthy();
      expect(provider.ensured).toHaveLength(1);
    });
  });

  describe('connection evidence and going live', () => {
    it('records a connection only when the provider sees the participant', async () => {
      const b = booking();
      await service.joinAsPatient(PATIENT, b.id);

      const e = await error(service.confirmConnectedAsPatient(PATIENT, b.id));

      expect(code(e)).toBe(ConsultationReason.NOT_CONNECTED);
      expect(
        participant(b.id, ConsultationParty.PATIENT).first_joined_at,
      ).toBeNull();
      expect(lastEvent(b.id)).toMatchObject({
        event_type: ConsultationEventType.PARTICIPANT_CONNECTED,
        outcome: ConsultationEventOutcome.DENIED,
        reason_code: ConsultationReason.NOT_CONNECTED,
      });
    });

    it('needs a token before a connection can be confirmed', async () => {
      const b = booking();

      const e = await error(service.confirmConnectedAsPatient(PATIENT, b.id));

      expect(code(e)).toBe(ConsultationReason.NO_ACTIVE_SESSION);
    });

    it('answers 503 and changes nothing when the provider cannot be asked', async () => {
      const b = booking();
      await service.joinAsPatient(PATIENT, b.id);
      connectLastToken();
      provider.failNext = new Error('provider down');

      const e = await error(service.confirmConnectedAsPatient(PATIENT, b.id));

      expect(e.getStatus()).toBe(503);
      expect(
        participant(b.id, ConsultationParty.PATIENT).first_joined_at,
      ).toBeNull();
    });

    it('stays scheduled with one party and goes live with both', async () => {
      const b = booking();
      await service.joinAsPatient(PATIENT, b.id);
      connectLastToken();

      const one = await service.confirmConnectedAsPatient(PATIENT, b.id);
      expect(one.session_status).toBe(ConsultationSessionStatus.SCHEDULED);

      await service.joinAsProfessional(PRO_USER, b.id);
      connectLastToken();
      const both = await service.confirmConnectedAsProfessional(PRO_USER, b.id);

      expect(both.session_status).toBe(ConsultationSessionStatus.LIVE);
      expect(both.state).toBe('in_progress');
      expect(session(b.id)?.started_at).toBeInstanceOf(Date);
      const types = events(b.id).map((e) => e.event_type);
      expect(
        types.filter((t) => t === ConsultationEventType.PARTICIPANT_CONNECTED),
      ).toHaveLength(2);
      expect(
        types.filter((t) => t === ConsultationEventType.SESSION_STARTED),
      ).toHaveLength(1);
    });

    it('is idempotent once confirmed and does not ask the provider again', async () => {
      const b = booking();
      await service.joinAsPatient(PATIENT, b.id);
      connectLastToken();
      await service.confirmConnectedAsPatient(PATIENT, b.id);
      provider.failNext = new Error('should not be called');

      await service.confirmConnectedAsPatient(PATIENT, b.id);

      expect(
        events(b.id).filter(
          (e) => e.event_type === ConsultationEventType.PARTICIPANT_CONNECTED,
        ),
      ).toHaveLength(1);
    });
  });

  describe('ending', () => {
    const attendBoth = async (bookingId: string) => {
      await service.joinAsPatient(PATIENT, bookingId);
      connectLastToken();
      await service.confirmConnectedAsPatient(PATIENT, bookingId);
      await service.joinAsProfessional(PRO_USER, bookingId);
      connectLastToken();
      await service.confirmConnectedAsProfessional(PRO_USER, bookingId);
    };

    it('completes the booking when the patient really connected', async () => {
      const b = booking();
      await attendBoth(b.id);
      const room = session(b.id)?.provider_room_name as string;

      const ended = await service.endAsProfessional(PRO_USER, b.id);

      expect(ended.state).toBe('completed');
      expect(bookingStatus(b.id)).toBe(BookingStatus.COMPLETED);
      expect(session(b.id)).toMatchObject({
        status: ConsultationSessionStatus.ENDED,
        end_reason: 'completed_by_professional',
      });
      // The room is torn down so connected clients are dropped.
      expect(provider.rooms.has(room)).toBe(false);
      expect([...provider.connected]).toHaveLength(0);
    });

    it('treats a patient who got a token but never connected as a no-show', async () => {
      const b = booking();
      await service.joinAsPatient(PATIENT, b.id);
      await service.joinAsProfessional(PRO_USER, b.id);
      connectLastToken();
      await service.confirmConnectedAsProfessional(PRO_USER, b.id);

      await service.endAsProfessional(PRO_USER, b.id);

      expect(bookingStatus(b.id)).toBe(BookingStatus.CONFIRMED);
      expect(session(b.id)).toMatchObject({
        status: ConsultationSessionStatus.EXPIRED,
        end_reason: 'patient_no_show',
      });
      expect(lastEvent(b.id)).toMatchObject({
        event_type: ConsultationEventType.SESSION_EXPIRED,
        reason_code: ConsultationReason.PATIENT_NO_SHOW,
      });
    });

    it('cannot be ended by the patient', async () => {
      const b = booking();
      await attendBoth(b.id);

      const e = await error(service.endAsProfessional(PATIENT, b.id));

      expect(e.getStatus()).toBe(404);
      expect(bookingStatus(b.id)).toBe(BookingStatus.CONFIRMED);
    });

    it('is not completed by the patient connecting or leaving', async () => {
      const b = booking();
      await attendBoth(b.id);
      // Patient drops out of the room; nothing on the server completes.
      provider.connected.clear();
      await service.getPatientStatus(PATIENT, b.id);

      expect(bookingStatus(b.id)).toBe(BookingStatus.CONFIRMED);
      expect(session(b.id)?.status).toBe(ConsultationSessionStatus.LIVE);
    });

    it('cannot be ended before the professional joined', async () => {
      const b = booking();
      await service.joinAsPatient(PATIENT, b.id);

      const e = await error(service.endAsProfessional(PRO_USER, b.id));

      expect(code(e)).toBe(ConsultationReason.NO_ACTIVE_SESSION);
    });

    it('refuses joins and connection reports after the end', async () => {
      const b = booking();
      await attendBoth(b.id);
      await service.endAsProfessional(PRO_USER, b.id);

      expect(code(await error(service.joinAsPatient(PATIENT, b.id)))).toBe(
        ConsultationReason.SESSION_ENDED,
      );
      expect(
        code(await error(service.confirmConnectedAsPatient(PATIENT, b.id))),
      ).toBe(ConsultationReason.NO_ACTIVE_SESSION);
    });
  });

  describe('LiveKit webhook', () => {
    let webhooks: ConsultationWebhookService;
    let sequence = 0;

    beforeEach(() => {
      webhooks = new ConsultationWebhookService(dataSource, provider, {
        child: () => logger,
      } as unknown as Logger);
    });

    const send = (event: {
      event: string;
      roomName: string;
      identity?: string;
      id?: string;
    }) => {
      sequence += 1;
      const signed = provider.signWebhook({
        id: event.id ?? `EV_${sequence}`,
        ...event,
      });
      return webhooks.handle(Buffer.from(signed.body), signed.authorization);
    };

    /** A booking with a session in the given status and a joined patient. */
    const sessionIn = async (status: ConsultationSessionStatus) => {
      const b = booking();
      await service.joinAsPatient(PATIENT, b.id);
      const row = store.where(ConsultationSession, { booking_id: b.id })[0];
      row.status = status;
      const s = session(b.id) as ConsultationSession;
      return {
        b,
        room: s.provider_room_name,
        identity: participant(b.id, ConsultationParty.PATIENT).id,
      };
    };

    it.each([
      ['no body', undefined, 'x'],
      ['a parsed (non-raw) body', { id: 'EV' }, 'x'],
      ['no signature', Buffer.from('{}'), undefined],
      ['a bad signature', Buffer.from('{}'), 'fake-sha256 nope'],
    ])(
      'rejects %s with a bare 401 and writes nothing',
      async (_l, body, auth) => {
        const before = store.rows(ConsultationEvent).length;

        const e = await error(webhooks.handle(body, auth));

        expect(e).toBeInstanceOf(UnauthorizedException);
        expect(e.getResponse()).toEqual({
          statusCode: 401,
          message: 'Unauthorized',
        });
        expect(store.rows(ConsultationEvent)).toHaveLength(before);
      },
    );

    it('rejects a body that was changed after signing', async () => {
      const { room } = await sessionIn(ConsultationSessionStatus.ENDED);
      const signed = provider.signWebhook({
        id: 'EV_t',
        event: 'room_started',
        roomName: 'oh_someone_else',
      });

      const e = await error(
        webhooks.handle(
          Buffer.from(signed.body.replace('oh_someone_else', room)),
          signed.authorization,
        ),
      );

      expect(e).toBeInstanceOf(UnauthorizedException);
      expect(provider.deleted).toHaveLength(0);
    });

    it.each([
      ConsultationSessionStatus.ENDED,
      ConsultationSessionStatus.EXPIRED,
      ConsultationSessionStatus.CANCELLED,
      ConsultationSessionStatus.FAILED,
    ])('closes a room that starts again for a %s session', async (status) => {
      const { b, room } = await sessionIn(status);

      await send({ event: 'room_started', roomName: room });

      expect(provider.deleted).toEqual([room]);
      expect(lastEvent(b.id)).toMatchObject({
        event_type: ConsultationEventType.ROOM_CLOSED_AFTER_END,
        outcome: ConsultationEventOutcome.SUCCEEDED,
        request_source: 'provider',
        actor_user_id: null,
      });
    });

    it('removes a participant who joins an ended session and closes the room', async () => {
      const { b, room, identity } = await sessionIn(
        ConsultationSessionStatus.ENDED,
      );

      await send({ event: 'participant_joined', roomName: room, identity });

      expect(provider.removed).toEqual([{ roomName: room, identity }]);
      expect(provider.deleted).toEqual([room]);
      expect(lastEvent(b.id)).toMatchObject({
        event_type: ConsultationEventType.ROOM_CLOSED_AFTER_END,
        participant_id: identity,
      });
    });

    it.each([
      ConsultationSessionStatus.SCHEDULED,
      ConsultationSessionStatus.LIVE,
    ])(
      'only records events for a %s session: no close, no attendance, no live',
      async (status) => {
        const { b, room, identity } = await sessionIn(status);

        await send({ event: 'room_started', roomName: room });
        await send({ event: 'participant_joined', roomName: room, identity });

        expect(provider.deleted).toHaveLength(0);
        expect(provider.removed).toHaveLength(0);
        expect(session(b.id)?.status).toBe(status);
        expect(
          participant(b.id, ConsultationParty.PATIENT).first_joined_at,
        ).toBeNull();
        expect(
          events(b.id)
            .map((e) => e.event_type)
            .slice(-2),
        ).toEqual([
          ConsultationEventType.PROVIDER_ROOM_STARTED,
          ConsultationEventType.PROVIDER_PARTICIPANT_JOINED,
        ]);
      },
    );

    it('never completes a booking from participant_left or room_finished', async () => {
      const { b, room, identity } = await sessionIn(
        ConsultationSessionStatus.LIVE,
      );

      await send({ event: 'participant_left', roomName: room, identity });
      await send({ event: 'room_finished', roomName: room });

      expect(bookingStatus(b.id)).toBe(BookingStatus.CONFIRMED);
      expect(session(b.id)?.status).toBe(ConsultationSessionStatus.LIVE);
      expect(provider.deleted).toHaveLength(0);
      expect(
        events(b.id)
          .map((e) => e.event_type)
          .slice(-2),
      ).toEqual([
        ConsultationEventType.PROVIDER_PARTICIPANT_LEFT,
        ConsultationEventType.PROVIDER_ROOM_FINISHED,
      ]);
    });

    it('treats a replayed event id as a no-op', async () => {
      const { b, room } = await sessionIn(ConsultationSessionStatus.ENDED);

      await send({ id: 'EV_same', event: 'room_started', roomName: room });
      await send({ id: 'EV_same', event: 'room_started', roomName: room });

      expect(provider.deleted).toEqual([room]);
      expect(
        events(b.id).filter((e) => e.provider_event_id === 'EV_same'),
      ).toHaveLength(1);
    });

    it('drops an unknown room without writing or touching the provider', async () => {
      const before = store.rows(ConsultationEvent).length;

      await send({ event: 'room_started', roomName: 'oh_unknown' });

      expect(store.rows(ConsultationEvent)).toHaveLength(before);
      expect(provider.deleted).toHaveLength(0);
    });

    it('ignores event kinds it does not handle', async () => {
      const { b, room } = await sessionIn(ConsultationSessionStatus.ENDED);
      const before = events(b.id).length;

      await send({ event: 'track_published', roomName: room });

      expect(events(b.id)).toHaveLength(before);
      expect(provider.deleted).toHaveLength(0);
    });

    it('fails retryably when the room cannot be closed, then succeeds on retry', async () => {
      const { b, room } = await sessionIn(ConsultationSessionStatus.ENDED);
      provider.failDeleteRoom = new Error('provider down');
      const signed = provider.signWebhook({
        id: 'EV_retry',
        event: 'room_started',
        roomName: room,
      });

      const e = await error(
        webhooks.handle(Buffer.from(signed.body), signed.authorization),
      );
      expect(e).toBeInstanceOf(InternalServerErrorException);
      expect(
        events(b.id).filter((x) => x.provider_event_id === 'EV_retry'),
      ).toHaveLength(0);

      provider.failDeleteRoom = null;
      await webhooks.handle(Buffer.from(signed.body), signed.authorization);

      expect(provider.deleted).toEqual([room]);
      expect(lastEvent(b.id)).toMatchObject({
        event_type: ConsultationEventType.ROOM_CLOSED_AFTER_END,
        provider_event_id: 'EV_retry',
      });
    });
  });
});
