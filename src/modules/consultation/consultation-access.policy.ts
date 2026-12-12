import {
  BookingStatus,
  ConsultationType,
} from '../booking/entities/booking.entity';

import {
  CONSULTATION_JOIN_GRACE_MINUTES,
  CONSULTATION_JOIN_OPENS_BEFORE_MINUTES,
} from './consultation.constants';
import {
  ConsultationReason,
  ConsultationSessionStatus,
} from './consultation.enums';

const MINUTE_MS = 60_000;

export interface IConsultationWindow {
  startsAt: Date;
  endsAt: Date;
  opensAt: Date;
  closesAt: Date;
}

export interface IJoinPolicyInput {
  booking: {
    consultation_type: ConsultationType;
    status: BookingStatus;
    is_paid: boolean;
  };
  window: IConsultationWindow;
  /** Status of the booking's most recent session, or null when none exists. */
  latestSessionStatus: ConsultationSessionStatus | null;
  requirePayment: boolean;
  now: Date;
}

export type JoinDecision =
  { allowed: true } | { allowed: false; reason: ConsultationReason };

/** Derives the joinable window from the slot's start and end instants. */
export function computeConsultationWindow(
  startsAt: Date,
  endsAt: Date,
): IConsultationWindow {
  return {
    startsAt,
    endsAt,
    opensAt: new Date(
      startsAt.getTime() - CONSULTATION_JOIN_OPENS_BEFORE_MINUTES * MINUTE_MS,
    ),
    closesAt: new Date(
      endsAt.getTime() + CONSULTATION_JOIN_GRACE_MINUTES * MINUTE_MS,
    ),
  };
}

const TERMINAL_SESSION_STATUSES = new Set<ConsultationSessionStatus>([
  ConsultationSessionStatus.ENDED,
  ConsultationSessionStatus.EXPIRED,
  ConsultationSessionStatus.CANCELLED,
  ConsultationSessionStatus.FAILED,
]);

export function isTerminalSessionStatus(
  status: ConsultationSessionStatus | null,
): boolean {
  return status !== null && TERMINAL_SESSION_STATUSES.has(status);
}

/**
 * Decides, from server-held facts only, whether a party may join. The caller
 * has already proven the actor is that party of this booking; nothing here
 * reads client input. Order matters: the cheapest, most permanent reasons
 * come first so the response is stable as the clock moves.
 */
export function evaluateJoin(input: IJoinPolicyInput): JoinDecision {
  const { booking, window, latestSessionStatus, requirePayment, now } = input;

  if (booking.consultation_type !== ConsultationType.VIDEO) {
    return { allowed: false, reason: ConsultationReason.NOT_VIDEO };
  }
  if (
    booking.status === BookingStatus.COMPLETED ||
    isTerminalSessionStatus(latestSessionStatus)
  ) {
    return { allowed: false, reason: ConsultationReason.SESSION_ENDED };
  }
  if (booking.status !== BookingStatus.CONFIRMED) {
    return { allowed: false, reason: ConsultationReason.NOT_CONFIRMED };
  }
  if (requirePayment && !booking.is_paid) {
    return { allowed: false, reason: ConsultationReason.UNPAID };
  }
  if (now.getTime() < window.opensAt.getTime()) {
    return { allowed: false, reason: ConsultationReason.TOO_EARLY };
  }
  if (now.getTime() > window.closesAt.getTime()) {
    return { allowed: false, reason: ConsultationReason.WINDOW_CLOSED };
  }
  return { allowed: true };
}

export type ConsultationState =
  'unavailable' | 'upcoming' | 'open' | 'in_progress' | 'completed' | 'closed';

/** Coarse state a client can render without doing any date maths itself. */
export function describeConsultationState(input: IJoinPolicyInput): {
  state: ConsultationState;
  canJoin: boolean;
  reason: ConsultationReason | null;
} {
  const decision = evaluateJoin(input);
  if (decision.allowed === true) {
    return {
      state:
        input.latestSessionStatus === ConsultationSessionStatus.LIVE
          ? 'in_progress'
          : 'open',
      canJoin: true,
      reason: null,
    };
  }

  const reason = (decision as { reason: ConsultationReason }).reason;
  const state: ConsultationState =
    reason === ConsultationReason.TOO_EARLY
      ? 'upcoming'
      : reason === ConsultationReason.WINDOW_CLOSED
        ? 'closed'
        : reason === ConsultationReason.SESSION_ENDED
          ? input.booking.status === BookingStatus.COMPLETED
            ? 'completed'
            : 'closed'
          : 'unavailable';
  return { state, canJoin: false, reason };
}
