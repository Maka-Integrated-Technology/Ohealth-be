/**
 * The only surface the backend uses to talk to a media provider. Controllers
 * and services depend on this, never on a vendor SDK, so switching vendor or
 * self-hosting changes one provider class and some environment variables.
 *
 * Webhook verification joins this port when the webhook endpoint lands.
 */
export interface IVideoRoomOptions {
  maxParticipants: number;
  /** Seconds a room with no one in it yet survives. */
  emptyTimeoutSeconds: number;
  /** Seconds a room survives after the last participant leaves. */
  departureTimeoutSeconds: number;
}

export interface IVideoTokenRequest {
  roomName: string;
  /** Opaque identity (a participant row id). Never a user id or a name. */
  identity: string;
  ttlSeconds: number;
  /**
   * Room limits carried in the token, so a room the provider auto-creates on
   * join gets the same limits as one created by `ensureRoom`.
   */
  room: IVideoRoomOptions;
}

/** The only provider notifications the backend acts on or records. */
export type VideoProviderEventKind =
  'room_started' | 'room_finished' | 'participant_joined' | 'participant_left';

/**
 * A verified provider notification reduced to the signed fields we trust:
 * the event id, the room name and the participant identity. Everything else
 * in the payload is ignored.
 */
export interface IVideoProviderEvent {
  id: string;
  /** null for event kinds the backend does not handle. */
  kind: VideoProviderEventKind | null;
  roomName: string;
  identity: string | null;
}

/** Thrown when a webhook signature is missing, invalid, tampered or stale. */
export class VideoWebhookRejectedError extends Error {
  constructor() {
    super('webhook rejected');
  }
}

export abstract class VideoProvider {
  /** Stored on the session row so a later provider switch is traceable. */
  abstract readonly name: string;

  /** URL clients connect to. Safe to return to authenticated clients. */
  abstract readonly clientUrl: string;

  /**
   * Creates the room if it does not exist. Must be idempotent. Called on the
   * first join of a session only, not on every join.
   */
  abstract ensureRoom(
    roomName: string,
    options: IVideoRoomOptions,
  ): Promise<void>;

  /**
   * Signs a join token for exactly one room. Grants are publish (camera and
   * microphone only) and subscribe: never room admin, record, ingress, hidden
   * or data publishing. Carries `room` limits where the provider supports it.
   */
  abstract issueToken(request: IVideoTokenRequest): Promise<string>;

  /**
   * Whether the provider currently sees this identity connected to the room.
   * Server-to-server, so it is evidence the client cannot fake. Returns false
   * for an unknown room or identity; throws only when the provider fails.
   */
  abstract isParticipantConnected(
    roomName: string,
    identity: string,
  ): Promise<boolean>;

  /**
   * Verifies a webhook against the provider's signature over the exact raw
   * body and returns the normalised event. Throws VideoWebhookRejectedError on
   * any verification failure.
   */
  abstract verifyWebhook(
    rawBody: string,
    authHeader: string | undefined,
  ): Promise<IVideoProviderEvent>;

  /**
   * Disconnects one identity so an already-issued token stops being useful.
   * An identity or room that is already gone counts as success.
   */
  abstract removeParticipant(roomName: string, identity: string): Promise<void>;

  /** Deletes the room and disconnects everyone. A missing room is success. */
  abstract deleteRoom(roomName: string): Promise<void>;
}
