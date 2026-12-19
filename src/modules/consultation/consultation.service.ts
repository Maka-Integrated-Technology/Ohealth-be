import { randomBytes } from 'crypto';

import {
  ConflictException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import {
  DataSource,
  EntityManager,
  IsNull,
  MoreThan,
  Not,
  Repository,
} from 'typeorm';
import { Logger } from 'winston';

import * as sysMsg from '../../constants/system.messages';
import { Booking, BookingStatus } from '../booking/entities/booking.entity';
import { ProfessionalAvailability } from '../professional/entities/professional-availability.entity';
import { Professional } from '../professional/entities/professional.entity';
import { PLATFORM_SCHEDULING_TIME_ZONE } from '../professional/professional-availability.constants';

import {
  IConsultationWindow,
  computeConsultationWindow,
  describeConsultationState,
  evaluateJoin,
  isTerminalSessionStatus,
} from './consultation-access.policy';
import {
  CONSULTATION_DEFAULT_DURATION_MINUTES,
  CONSULTATION_MAX_PARTICIPANTS,
  CONSULTATION_ROOM_DEPARTURE_TIMEOUT_SECONDS,
  CONSULTATION_ROOM_EMPTY_TIMEOUT_SECONDS,
  CONSULTATION_ROOM_NAME_PREFIX,
  CONSULTATION_TOKEN_MAX_PER_MINUTE,
  CONSULTATION_TOKEN_TTL_SECONDS,
} from './consultation.constants';
import {
  ConsultationChannel,
  ConsultationEndReason,
  ConsultationEventOutcome,
  ConsultationEventType,
  ConsultationParty,
  ConsultationReason,
  ConsultationRequestSource,
  ConsultationSessionStatus,
} from './consultation.enums';
import {
  ConsultationStatusResponseDto,
  JoinConsultationResponseDto,
} from './dto/consultation-response.dto';
import { ConsultationEvent } from './entities/consultation-event.entity';
import { ConsultationParticipant } from './entities/consultation-participant.entity';
import { ConsultationSession } from './entities/consultation-session.entity';
import {
  IVideoRoomOptions,
  VideoProvider,
} from './providers/video-provider.port';

const MINUTE_MS = 60_000;

/** Sent with ensureRoom and inside every token (see the LiveKit provider). */
const ROOM_OPTIONS: IVideoRoomOptions = {
  maxParticipants: CONSULTATION_MAX_PARTICIPANTS,
  emptyTimeoutSeconds: CONSULTATION_ROOM_EMPTY_TIMEOUT_SECONDS,
  departureTimeoutSeconds: CONSULTATION_ROOM_DEPARTURE_TIMEOUT_SECONDS,
};

interface IActor {
  userId: string;
  party: ConsultationParty;
  booking: Booking;
}

type JoinTransactionResult =
  | { kind: 'denied'; reason: ConsultationReason }
  | {
      kind: 'ready';
      session: ConsultationSession;
      participant: ConsultationParticipant;
      /** No token has been issued in this session yet. */
      firstJoin: boolean;
    };

/**
 * Owns the consultation session: who may join a booking's call, when, and
 * what completes it. The media provider is told only an opaque room name and
 * identity. The client never supplies a role, party, room or identity.
 */
@Injectable()
export class ConsultationService {
  private readonly logger: Logger;

  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
    @InjectRepository(Professional)
    private readonly professionalRepository: Repository<Professional>,
    @InjectRepository(ProfessionalAvailability)
    private readonly availabilityRepository: Repository<ProfessionalAvailability>,
    @InjectRepository(ConsultationSession)
    private readonly sessionRepository: Repository<ConsultationSession>,
    private readonly dataSource: DataSource,
    private readonly config: ConfigService,
    private readonly provider: VideoProvider,
    @Inject(WINSTON_MODULE_PROVIDER) logger: Logger,
  ) {
    this.logger = logger.child({ context: ConsultationService.name });
  }

  // ── Public API (one method per route) ────────────────────────────────

  async joinAsPatient(
    userId: string,
    bookingId: string,
  ): Promise<JoinConsultationResponseDto> {
    this.assertEnabled();
    return this.join(await this.resolvePatient(userId, bookingId));
  }

  async joinAsProfessional(
    userId: string,
    bookingId: string,
  ): Promise<JoinConsultationResponseDto> {
    this.assertEnabled();
    return this.join(await this.resolveProfessional(userId, bookingId));
  }

  async getPatientStatus(
    userId: string,
    bookingId: string,
  ): Promise<ConsultationStatusResponseDto> {
    this.assertEnabled();
    return this.status(await this.resolvePatient(userId, bookingId));
  }

  async getProfessionalStatus(
    userId: string,
    bookingId: string,
  ): Promise<ConsultationStatusResponseDto> {
    this.assertEnabled();
    return this.status(await this.resolveProfessional(userId, bookingId));
  }

  /**
   * Called by a client once it has connected to the room. The server asks the
   * provider whether that participant identity is really in the room, so a
   * client cannot claim attendance it did not have. Idempotent.
   */
  async confirmConnectedAsPatient(
    userId: string,
    bookingId: string,
  ): Promise<ConsultationStatusResponseDto> {
    this.assertEnabled();
    return this.confirmConnected(await this.resolvePatient(userId, bookingId));
  }

  async confirmConnectedAsProfessional(
    userId: string,
    bookingId: string,
  ): Promise<ConsultationStatusResponseDto> {
    this.assertEnabled();
    return this.confirmConnected(
      await this.resolveProfessional(userId, bookingId),
    );
  }

  /**
   * Only the professional ends a consultation. This is the single completion
   * path in v1 (besides the planned sweeper expiring sessions past the join
   * window); provider presence never completes a booking by itself. The
   * booking becomes `completed` only if the patient's connection was confirmed
   * with the provider (`first_joined_at`); a token alone is not attendance.
   * Otherwise the session expires as a patient no-show and the booking stays
   * `confirmed` for a human decision. Idempotent.
   */
  async endAsProfessional(
    userId: string,
    bookingId: string,
  ): Promise<ConsultationStatusResponseDto> {
    this.assertEnabled();
    const actor = await this.resolveProfessional(userId, bookingId);

    const outcome = await this.dataSource.transaction(async (manager) => {
      await this.lockBooking(manager, actor.booking.id);
      const latest = await this.latestSession(manager, actor.booking.id);

      if (!latest) {
        await this.recordEvent(manager, {
          booking_id: actor.booking.id,
          actor_user_id: userId,
          event_type: ConsultationEventType.SESSION_ENDED,
          outcome: ConsultationEventOutcome.DENIED,
          reason_code: ConsultationReason.NO_ACTIVE_SESSION,
        });
        return { kind: 'no_session' as const };
      }
      if (isTerminalSessionStatus(latest.status)) {
        return { kind: 'already_ended' as const, session: latest };
      }

      const participants = await manager.find(ConsultationParticipant, {
        where: { session_id: latest.id },
      });
      const joined = (party: ConsultationParty) =>
        participants.some((p) => p.party === party && p.join_count > 0);
      const professional = participants.find(
        (p) => p.party === ConsultationParty.PROFESSIONAL,
      );
      if (!joined(ConsultationParty.PROFESSIONAL)) {
        await this.recordEvent(manager, {
          booking_id: actor.booking.id,
          session_id: latest.id,
          actor_user_id: userId,
          event_type: ConsultationEventType.SESSION_ENDED,
          outcome: ConsultationEventOutcome.DENIED,
          reason_code: ConsultationReason.NO_ACTIVE_SESSION,
        });
        return { kind: 'no_session' as const };
      }

      const completed = participants.some(
        (p) =>
          p.party === ConsultationParty.PATIENT && p.first_joined_at !== null,
      );
      latest.status = completed
        ? ConsultationSessionStatus.ENDED
        : ConsultationSessionStatus.EXPIRED;
      latest.end_reason = completed
        ? ConsultationEndReason.COMPLETED_BY_PROFESSIONAL
        : ConsultationEndReason.PATIENT_NO_SHOW;
      latest.ended_at = new Date();
      await manager.save(ConsultationSession, latest);

      if (completed) {
        await manager.update(
          Booking,
          { id: actor.booking.id, status: BookingStatus.CONFIRMED },
          { status: BookingStatus.COMPLETED },
        );
      }
      await this.recordEvent(manager, {
        booking_id: actor.booking.id,
        session_id: latest.id,
        participant_id: professional?.id ?? null,
        actor_user_id: userId,
        event_type: completed
          ? ConsultationEventType.SESSION_ENDED
          : ConsultationEventType.SESSION_EXPIRED,
        outcome: ConsultationEventOutcome.SUCCEEDED,
        reason_code: completed
          ? ConsultationReason.COMPLETED_BY_PROFESSIONAL
          : ConsultationReason.PATIENT_NO_SHOW,
      });
      return { kind: 'ended' as const, session: latest };
    });

    if (outcome.kind === 'no_session') {
      throw new ConflictException({
        statusCode: HttpStatus.CONFLICT,
        message: 'there is no active consultation to end',
        code: ConsultationReason.NO_ACTIVE_SESSION,
      });
    }

    if (outcome.kind === 'ended') {
      // Best effort: the database already says the call is over, and
      // a failure here only leaves an empty room for the provider to reap.
      await this.provider
        .deleteRoom(outcome.session.provider_room_name)
        .catch((error: unknown) =>
          this.logger.warn(
            `Consultation room cleanup failed session=${outcome.session.id}: ${describeError(error)}`,
          ),
        );
      this.logger.info(
        `Consultation ${outcome.session.status} session=${outcome.session.id} booking=${actor.booking.id}`,
      );
    }

    return this.status(actor);
  }

  // ── Join ─────────────────────────────────────────────────────────────

  private async join(actor: IActor): Promise<JoinConsultationResponseDto> {
    const now = new Date();
    const window = await this.resolveWindow(actor.booking);

    const result = await this.dataSource.transaction(
      (manager): Promise<JoinTransactionResult> =>
        this.authorizeAndPrepare(manager, actor, window, now),
    );

    if (result.kind === 'denied') {
      throw this.denialException(result.reason, window);
    }

    const { session, participant, firstJoin } = result;
    let token: string;
    try {
      // The room is created once per session, on its first join. Later joins
      // skip the provider's room API: the token carries the same limits, so a
      // room the provider reaped and auto-creates again keeps them.
      if (firstJoin) {
        await this.provider.ensureRoom(
          session.provider_room_name,
          ROOM_OPTIONS,
        );
      }
      token = await this.provider.issueToken({
        roomName: session.provider_room_name,
        identity: participant.id,
        ttlSeconds: CONSULTATION_TOKEN_TTL_SECONDS,
        room: ROOM_OPTIONS,
      });
    } catch (error) {
      this.logger.error(
        `Consultation provider failure session=${session.id}: ${describeError(error)}`,
      );
      await this.recordEvent(this.dataSource.manager, {
        booking_id: actor.booking.id,
        session_id: session.id,
        participant_id: participant.id,
        actor_user_id: actor.userId,
        event_type: ConsultationEventType.TOKEN_DENIED,
        outcome: ConsultationEventOutcome.FAILED,
        reason_code: ConsultationReason.PROVIDER_UNAVAILABLE,
      }).catch(() => undefined);
      throw new ServiceUnavailableException({
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        message: 'video service is temporarily unavailable',
        code: ConsultationReason.PROVIDER_UNAVAILABLE,
      });
    }

    // The token is returned only once the audit row is durable, so an
    // issued credential always has a record.
    await this.dataSource.transaction(async (manager) => {
      await manager.increment(
        ConsultationParticipant,
        { id: participant.id },
        'join_count',
        1,
      );
      // first_joined_at is set only by a provider-confirmed connection.
      await manager.update(
        ConsultationParticipant,
        { id: participant.id },
        { last_token_issued_at: now },
      );
      await this.recordEvent(manager, {
        booking_id: actor.booking.id,
        session_id: session.id,
        participant_id: participant.id,
        actor_user_id: actor.userId,
        event_type: ConsultationEventType.TOKEN_ISSUED,
        outcome: ConsultationEventOutcome.SUCCEEDED,
      });
    });

    return {
      url: this.provider.clientUrl,
      token,
      expires_at: new Date(
        now.getTime() + CONSULTATION_TOKEN_TTL_SECONDS * 1000,
      ).toISOString(),
      party: actor.party,
      session: {
        id: session.id,
        status: session.status,
        opens_at: session.join_opens_at.toISOString(),
        closes_at: session.join_closes_at.toISOString(),
      },
    };
  }

  /**
   * Runs under a row lock on the booking so concurrent joins, a cancellation
   * and an end cannot interleave. Every denial is recorded in the same
   * transaction that decided it.
   */
  private async authorizeAndPrepare(
    manager: EntityManager,
    actor: IActor,
    window: IConsultationWindow,
    now: Date,
  ): Promise<JoinTransactionResult> {
    await this.lockBooking(manager, actor.booking.id);
    const booking = await manager.findOneOrFail(Booking, {
      where: { id: actor.booking.id },
    });
    const latest = await this.latestSession(manager, booking.id);

    const deny = async (
      reason: ConsultationReason,
      participantId: string | null = null,
    ): Promise<JoinTransactionResult> => {
      await this.recordEvent(manager, {
        booking_id: booking.id,
        session_id:
          latest && !isTerminalSessionStatus(latest.status) ? latest.id : null,
        participant_id: participantId,
        actor_user_id: actor.userId,
        event_type: ConsultationEventType.TOKEN_DENIED,
        outcome: ConsultationEventOutcome.DENIED,
        reason_code: reason,
      });
      return { kind: 'denied', reason };
    };

    const decision = evaluateJoin({
      booking,
      window,
      latestSessionStatus: latest?.status ?? null,
      requirePayment: this.requirePayment(),
      now,
    });
    if (decision.allowed === false) return deny(decision.reason);

    let session = latest;
    if (!session) {
      session = await manager.save(
        ConsultationSession,
        manager.create(ConsultationSession, {
          booking_id: booking.id,
          channel: ConsultationChannel.VIDEO,
          provider: this.provider.name,
          provider_room_name: newRoomName(),
          status: ConsultationSessionStatus.SCHEDULED,
          scheduled_start_at: window.startsAt,
          scheduled_end_at: window.endsAt,
          join_opens_at: window.opensAt,
          join_closes_at: window.closesAt,
          started_at: null,
          ended_at: null,
          end_reason: null,
        }),
      );
      await this.recordEvent(manager, {
        booking_id: booking.id,
        session_id: session.id,
        actor_user_id: actor.userId,
        event_type: ConsultationEventType.SESSION_CREATED,
        outcome: ConsultationEventOutcome.SUCCEEDED,
      });
    }

    let participant = await manager.findOne(ConsultationParticipant, {
      where: { session_id: session.id, party: actor.party },
    });
    if (!participant) {
      participant = await manager.save(
        ConsultationParticipant,
        manager.create(ConsultationParticipant, {
          session_id: session.id,
          user_id: actor.userId,
          party: actor.party,
          join_count: 0,
          first_joined_at: null,
          last_token_issued_at: null,
        }),
      );
    }

    const recentTokens = await manager.count(ConsultationEvent, {
      where: {
        participant_id: participant.id,
        event_type: ConsultationEventType.TOKEN_ISSUED,
        occurred_at: MoreThan(new Date(now.getTime() - MINUTE_MS)),
      },
    });
    if (recentTokens >= CONSULTATION_TOKEN_MAX_PER_MINUTE) {
      return deny(ConsultationReason.RATE_LIMITED, participant.id);
    }

    // Derived from existing columns, so no room-created marker is needed:
    // join_count only grows after a token was issued, which in turn only
    // happens after the first join's ensureRoom succeeded.
    const joinedBefore = await manager.count(ConsultationParticipant, {
      where: { session_id: session.id, join_count: MoreThan(0) },
    });

    return {
      kind: 'ready',
      session,
      participant,
      firstJoin: joinedBefore === 0,
    };
  }

  // ── Connection evidence and the live transition ──────────────────────

  private async confirmConnected(
    actor: IActor,
  ): Promise<ConsultationStatusResponseDto> {
    const manager = this.dataSource.manager;
    const session = await this.latestSession(manager, actor.booking.id);
    const participant =
      session && !isTerminalSessionStatus(session.status)
        ? await manager.findOne(ConsultationParticipant, {
            where: { session_id: session.id, party: actor.party },
          })
        : null;
    if (!session || !participant || participant.join_count === 0) {
      throw new ConflictException({
        statusCode: HttpStatus.CONFLICT,
        message: 'there is no active consultation to connect to',
        code: ConsultationReason.NO_ACTIVE_SESSION,
      });
    }
    if (participant.first_joined_at) return this.status(actor);

    // Asked outside the database lock: it is a network call.
    let present: boolean;
    try {
      present = await this.provider.isParticipantConnected(
        session.provider_room_name,
        participant.id,
      );
    } catch (error) {
      this.logger.error(
        `Consultation presence check failed session=${session.id}: ${describeError(error)}`,
      );
      throw new ServiceUnavailableException({
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        message: 'video service is temporarily unavailable',
        code: ConsultationReason.PROVIDER_UNAVAILABLE,
      });
    }

    if (!present) {
      await this.recordEvent(manager, {
        booking_id: actor.booking.id,
        session_id: session.id,
        participant_id: participant.id,
        actor_user_id: actor.userId,
        event_type: ConsultationEventType.PARTICIPANT_CONNECTED,
        outcome: ConsultationEventOutcome.DENIED,
        reason_code: ConsultationReason.NOT_CONNECTED,
      });
      throw new ConflictException({
        statusCode: HttpStatus.CONFLICT,
        message: 'the video service does not see you in the call yet',
        code: ConsultationReason.NOT_CONNECTED,
      });
    }

    await this.dataSource.transaction(async (tx) => {
      await this.lockBooking(tx, actor.booking.id);
      const current = await tx.findOne(ConsultationSession, {
        where: { id: session.id },
      });
      // Ended or cancelled while we asked the provider: nothing to record.
      if (!current || isTerminalSessionStatus(current.status)) return;

      const now = new Date();
      const marked = await tx.update(
        ConsultationParticipant,
        { id: participant.id, first_joined_at: IsNull() },
        { first_joined_at: now },
      );
      if (!marked.affected) return;
      await this.recordEvent(tx, {
        booking_id: actor.booking.id,
        session_id: current.id,
        participant_id: participant.id,
        actor_user_id: actor.userId,
        event_type: ConsultationEventType.PARTICIPANT_CONNECTED,
        outcome: ConsultationEventOutcome.SUCCEEDED,
      });

      // `live` = the first moment both parties have a confirmed connection.
      const connected = await tx.count(ConsultationParticipant, {
        where: { session_id: current.id, first_joined_at: Not(IsNull()) },
      });
      if (
        connected >= CONSULTATION_MAX_PARTICIPANTS &&
        current.status === ConsultationSessionStatus.SCHEDULED
      ) {
        current.status = ConsultationSessionStatus.LIVE;
        current.started_at = now;
        await tx.save(ConsultationSession, current);
        await this.recordEvent(tx, {
          booking_id: actor.booking.id,
          session_id: current.id,
          participant_id: participant.id,
          actor_user_id: actor.userId,
          event_type: ConsultationEventType.SESSION_STARTED,
          outcome: ConsultationEventOutcome.SUCCEEDED,
        });
      }
    });

    return this.status(actor);
  }

  // ── Status ───────────────────────────────────────────────────────────

  private async status(actor: IActor): Promise<ConsultationStatusResponseDto> {
    const window = await this.resolveWindow(actor.booking);
    const latest = await this.latestSession(
      this.dataSource.manager,
      actor.booking.id,
    );
    const booking = await this.bookingRepository.findOneOrFail({
      where: { id: actor.booking.id },
    });
    const described = describeConsultationState({
      booking,
      window,
      latestSessionStatus: latest?.status ?? null,
      requirePayment: this.requirePayment(),
      now: new Date(),
    });

    return {
      booking_id: booking.id,
      state: described.state,
      can_join: described.canJoin,
      reason: described.reason,
      opens_at: window.opensAt.toISOString(),
      closes_at: window.closesAt.toISOString(),
      session_status: latest?.status ?? null,
    };
  }

  // ── Resolution (who is calling, for which booking) ───────────────────

  /**
   * "Not found" and "not yours" are indistinguishable on purpose. The
   * relationship is part of the query predicate, never checked afterwards.
   */
  private async resolvePatient(
    userId: string,
    bookingId: string,
  ): Promise<IActor> {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId, patient_id: userId },
    });
    if (!booking) throw new NotFoundException(sysMsg.BOOKING_NOT_FOUND);
    return { userId, party: ConsultationParty.PATIENT, booking };
  }

  private async resolveProfessional(
    userId: string,
    bookingId: string,
  ): Promise<IActor> {
    const professional = await this.professionalRepository.findOne({
      where: { user_id: userId },
    });
    if (!professional) throw new NotFoundException(sysMsg.BOOKING_NOT_FOUND);

    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId, professional_id: professional.id },
    });
    // A user who is both sides of one booking cannot talk to themself.
    if (!booking || booking.patient_id === userId) {
      throw new NotFoundException(sysMsg.BOOKING_NOT_FOUND);
    }
    return { userId, party: ConsultationParty.PROFESSIONAL, booking };
  }

  // ── Helpers ──────────────────────────────────────────────────────────

  /**
   * The booking stores a date and start time only. The slot it was booked
   * from holds the end time and the zone those local times belong to; a
   * booking whose slot is gone falls back to the platform zone and a default
   * duration. The instant is computed by PostgreSQL from the stored zone,
   * never from the zone of this server.
   */
  private async resolveWindow(booking: Booking): Promise<IConsultationWindow> {
    const slot = booking.availability_id
      ? await this.availabilityRepository.findOne({
          where: { id: booking.availability_id },
        })
      : null;
    const zone = slot?.time_zone ?? PLATFORM_SCHEDULING_TIME_ZONE;

    const rows: Array<{ starts_at: Date; ends_at: Date | null }> =
      await this.dataSource.query(
        `SELECT (($1::date + $2::time) AT TIME ZONE $3) AS starts_at,
                CASE WHEN $4::time IS NULL THEN NULL
                     ELSE (($1::date + $4::time) AT TIME ZONE $3) END AS ends_at`,
        [
          booking.booking_date,
          booking.booking_time,
          zone,
          slot?.end_time ?? null,
        ],
      );
    const startsAt = new Date(rows[0].starts_at);
    const slotEnd = rows[0].ends_at ? new Date(rows[0].ends_at) : null;
    const endsAt =
      slotEnd && slotEnd.getTime() > startsAt.getTime()
        ? slotEnd
        : new Date(
            startsAt.getTime() +
              CONSULTATION_DEFAULT_DURATION_MINUTES * MINUTE_MS,
          );
    return computeConsultationWindow(startsAt, endsAt);
  }

  private latestSession(
    manager: EntityManager,
    bookingId: string,
  ): Promise<ConsultationSession | null> {
    return manager.findOne(ConsultationSession, {
      where: { booking_id: bookingId },
      order: { created_at: 'DESC' },
    });
  }

  private async lockBooking(
    manager: EntityManager,
    bookingId: string,
  ): Promise<void> {
    await manager.query(
      `SELECT "id" FROM "bookings" WHERE "id" = $1 FOR UPDATE`,
      [bookingId],
    );
  }

  private recordEvent(
    manager: EntityManager,
    event: Pick<ConsultationEvent, 'booking_id' | 'event_type' | 'outcome'> &
      Partial<
        Pick<
          ConsultationEvent,
          'session_id' | 'participant_id' | 'actor_user_id' | 'reason_code'
        >
      >,
  ): Promise<ConsultationEvent> {
    return manager.save(
      ConsultationEvent,
      manager.create(ConsultationEvent, {
        session_id: null,
        participant_id: null,
        actor_user_id: null,
        reason_code: null,
        request_source: ConsultationRequestSource.API,
        provider_event_id: null,
        ...event,
      }),
    );
  }

  private denialException(
    reason: ConsultationReason,
    window: IConsultationWindow,
  ): HttpException {
    if (reason === ConsultationReason.RATE_LIMITED) {
      return new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: 'too many join attempts, try again shortly',
          code: reason,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    // Only the booking's own parties reach this point, so the window is theirs
    // to know.
    return new ConflictException({
      statusCode: HttpStatus.CONFLICT,
      message: DENIAL_MESSAGES[reason] ?? 'consultation cannot be joined',
      code: reason,
      opens_at: window.opensAt.toISOString(),
      closes_at: window.closesAt.toISOString(),
    });
  }

  private assertEnabled(): void {
    if (!this.config.get<boolean>('consultation.videoEnabled')) {
      throw new NotFoundException('video consultations are not enabled');
    }
  }

  private requirePayment(): boolean {
    return this.config.get<boolean>('consultation.requirePayment') === true;
  }
}

const DENIAL_MESSAGES: Partial<Record<ConsultationReason, string>> = {
  [ConsultationReason.NOT_VIDEO]: 'this booking is not a video consultation',
  [ConsultationReason.NOT_CONFIRMED]: 'the booking has not been confirmed',
  [ConsultationReason.UNPAID]: 'the booking has not been paid for',
  [ConsultationReason.TOO_EARLY]: 'the consultation is not open yet',
  [ConsultationReason.WINDOW_CLOSED]: 'the consultation window has closed',
  [ConsultationReason.SESSION_ENDED]: 'the consultation has already ended',
};

function newRoomName(): string {
  return `${CONSULTATION_ROOM_NAME_PREFIX}${randomBytes(16).toString('hex')}`;
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
