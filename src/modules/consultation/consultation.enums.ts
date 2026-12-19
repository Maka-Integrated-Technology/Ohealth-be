export enum ConsultationChannel {
  VIDEO = 'video',
}

export enum ConsultationSessionStatus {
  SCHEDULED = 'scheduled',
  LIVE = 'live',
  ENDED = 'ended',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
  FAILED = 'failed',
}

/** Statuses from which a session can still be joined or ended. */
export const OPEN_CONSULTATION_SESSION_STATUSES = [
  ConsultationSessionStatus.SCHEDULED,
  ConsultationSessionStatus.LIVE,
] as const;

export enum ConsultationParty {
  PATIENT = 'patient',
  PROFESSIONAL = 'professional',
}

export enum ConsultationEndReason {
  COMPLETED_BY_PROFESSIONAL = 'completed_by_professional',
  PROFESSIONAL_NO_SHOW = 'professional_no_show',
  PATIENT_NO_SHOW = 'patient_no_show',
  WINDOW_ELAPSED = 'window_elapsed',
  CANCELLED = 'cancelled',
  PROVIDER_FAILURE = 'provider_failure',
}

export enum ConsultationEventType {
  SESSION_CREATED = 'session_created',
  TOKEN_ISSUED = 'token_issued',
  TOKEN_DENIED = 'token_denied',
  /** A participant's presence in the room was confirmed with the provider. */
  PARTICIPANT_CONNECTED = 'participant_connected',
  /** Both parties confirmed connected: the session became `live`. */
  SESSION_STARTED = 'session_started',
  /**
   * Signed provider notifications. Recorded for audit only: they never grant
   * access, mark attendance, start or complete anything.
   */
  PROVIDER_ROOM_STARTED = 'provider_room_started',
  PROVIDER_ROOM_FINISHED = 'provider_room_finished',
  PROVIDER_PARTICIPANT_JOINED = 'provider_participant_joined',
  PROVIDER_PARTICIPANT_LEFT = 'provider_participant_left',
  /** A room reappeared for a terminal session and was deleted again. */
  ROOM_CLOSED_AFTER_END = 'room_closed_after_end',
  SESSION_ENDED = 'session_ended',
  SESSION_EXPIRED = 'session_expired',
  SESSION_CANCELLED = 'session_cancelled',
}

export enum ConsultationEventOutcome {
  SUCCEEDED = 'succeeded',
  DENIED = 'denied',
  FAILED = 'failed',
}

export enum ConsultationRequestSource {
  WEB = 'web',
  MOBILE = 'mobile',
  API = 'api',
  PROVIDER = 'provider',
}

/** Allowlisted reasons stored on denial and end events. Never free text. */
export enum ConsultationReason {
  NOT_VIDEO = 'not_video',
  NOT_CONFIRMED = 'not_confirmed',
  UNPAID = 'unpaid',
  TOO_EARLY = 'too_early',
  WINDOW_CLOSED = 'window_closed',
  SESSION_ENDED = 'session_ended',
  RATE_LIMITED = 'rate_limited',
  PROVIDER_UNAVAILABLE = 'provider_unavailable',
  NO_ACTIVE_SESSION = 'no_active_session',
  /** The provider does not see the participant in the room. */
  NOT_CONNECTED = 'not_connected',
  COMPLETED_BY_PROFESSIONAL = 'completed_by_professional',
  PATIENT_NO_SHOW = 'patient_no_show',
  WINDOW_ELAPSED = 'window_elapsed',
  CANCELLED = 'cancelled',
}
