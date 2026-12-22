import {
  Inject,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { DataSource } from 'typeorm';
import { Logger } from 'winston';

import { isTerminalSessionStatus } from '../consultation-access.policy';
import {
  ConsultationEventOutcome,
  ConsultationEventType,
  ConsultationRequestSource,
} from '../consultation.enums';
import { ConsultationEvent } from '../entities/consultation-event.entity';
import { ConsultationParticipant } from '../entities/consultation-participant.entity';
import { ConsultationSession } from '../entities/consultation-session.entity';
import {
  IVideoProviderEvent,
  VideoProvider,
  VideoProviderEventKind,
  VideoWebhookRejectedError,
} from '../providers/video-provider.port';

const EVENT_TYPES: Record<VideoProviderEventKind, ConsultationEventType> = {
  room_started: ConsultationEventType.PROVIDER_ROOM_STARTED,
  room_finished: ConsultationEventType.PROVIDER_ROOM_FINISHED,
  participant_joined: ConsultationEventType.PROVIDER_PARTICIPANT_JOINED,
  participant_left: ConsultationEventType.PROVIDER_PARTICIPANT_LEFT,
};

/** Events that mean a room is open, which must not happen after the end. */
const OPENING_EVENTS = new Set<VideoProviderEventKind>([
  'room_started',
  'participant_joined',
]);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Handles signed LiveKit webhooks. Its only power is closing a room that
 * reappears for a session that is already over (a token cannot be revoked, so
 * a recently issued one can still connect and auto-create the room). It never
 * grants access, marks attendance, starts or completes a session: those stay
 * with the authenticated, provider-verified API flows.
 */
@Injectable()
export class ConsultationWebhookService {
  private readonly logger: Logger;

  constructor(
    private readonly dataSource: DataSource,
    private readonly provider: VideoProvider,
    @Inject(WINSTON_MODULE_PROVIDER) logger: Logger,
  ) {
    this.logger = logger.child({ context: ConsultationWebhookService.name });
  }

  async handle(rawBody: unknown, authHeader: string | undefined) {
    const event = await this.verify(rawBody, authHeader);
    if (!event.kind) return;

    const manager = this.dataSource.manager;
    const session = await manager.findOne(ConsultationSession, {
      where: { provider_room_name: event.roomName },
    });
    if (!session) {
      // Not ours or already purged. Same 200 as any other event.
      this.logger.warn('Consultation webhook dropped: unknown room');
      return;
    }

    // Cheap duplicate check first; the unique index is the real guarantee.
    const seen = await manager.count(ConsultationEvent, {
      where: { provider_event_id: event.id },
    });
    if (seen > 0) return;

    const participantId = await this.participantOf(session.id, event.identity);
    const closeRoom =
      OPENING_EVENTS.has(event.kind) && isTerminalSessionStatus(session.status);

    if (closeRoom) {
      // Side effects come before the audit row so that a failure leaves no
      // row behind and LiveKit's retry repeats the work. Both calls are
      // idempotent (a missing room or participant is success).
      if (event.kind === 'participant_joined' && event.identity) {
        await this.provider
          .removeParticipant(session.provider_room_name, event.identity)
          .catch(() => undefined);
      }
      try {
        await this.provider.deleteRoom(session.provider_room_name);
      } catch (error) {
        this.logger.error(
          `Consultation webhook room close failed session=${session.id}: ${describeError(error)}`,
        );
        throw new InternalServerErrorException();
      }
    }

    const recorded = await this.record({
      booking_id: session.booking_id,
      session_id: session.id,
      participant_id: participantId,
      event_type: closeRoom
        ? ConsultationEventType.ROOM_CLOSED_AFTER_END
        : EVENT_TYPES[event.kind],
      outcome: ConsultationEventOutcome.SUCCEEDED,
      provider_event_id: event.id,
    });
    if (recorded && closeRoom) {
      this.logger.warn(
        `Consultation room closed after end session=${session.id}`,
      );
    }
  }

  private async verify(
    rawBody: unknown,
    authHeader: string | undefined,
  ): Promise<IVideoProviderEvent> {
    try {
      if (!Buffer.isBuffer(rawBody)) throw new VideoWebhookRejectedError();
      return await this.provider.verifyWebhook(
        rawBody.toString('utf8'),
        authHeader,
      );
    } catch (error) {
      if (!(error instanceof VideoWebhookRejectedError)) {
        this.logger.error(
          `Consultation webhook verification error: ${describeError(error)}`,
        );
      }
      // No audit row: an unauthenticated caller must not be able to write to
      // the database. No detail in the response either.
      this.logger.warn('Consultation webhook rejected');
      throw new UnauthorizedException();
    }
  }

  /** Maps the signed identity to this session's participant row, if any. */
  private async participantOf(
    sessionId: string,
    identity: string | null,
  ): Promise<string | null> {
    if (!identity || !UUID.test(identity)) return null;
    const participant = await this.dataSource.manager.findOne(
      ConsultationParticipant,
      { where: { id: identity, session_id: sessionId } },
    );
    return participant?.id ?? null;
  }

  /** Inserts the audit row; false when the provider event id already exists. */
  private async record(
    event: Pick<
      ConsultationEvent,
      | 'booking_id'
      | 'session_id'
      | 'participant_id'
      | 'event_type'
      | 'outcome'
      | 'provider_event_id'
    >,
  ): Promise<boolean> {
    const manager = this.dataSource.manager;
    try {
      await manager.save(
        ConsultationEvent,
        manager.create(ConsultationEvent, {
          actor_user_id: null,
          reason_code: null,
          request_source: ConsultationRequestSource.PROVIDER,
          ...event,
        }),
      );
      return true;
    } catch (error) {
      if (isUniqueViolation(error)) return false;
      throw error;
    }
  }
}

function isUniqueViolation(error: unknown): boolean {
  const candidate = error as {
    code?: string;
    driverError?: { code?: string };
  };
  return (
    candidate?.code === '23505' || candidate?.driverError?.code === '23505'
  );
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
