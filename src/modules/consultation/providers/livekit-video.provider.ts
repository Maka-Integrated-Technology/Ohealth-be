import {
  AccessToken,
  ParticipantInfo_State,
  RoomConfiguration,
  RoomServiceClient,
  ServerError,
  TrackSource,
  WebhookReceiver,
} from 'livekit-server-sdk';

import {
  IVideoProviderEvent,
  IVideoRoomOptions,
  IVideoTokenRequest,
  VideoProvider,
  VideoProviderEventKind,
  VideoWebhookRejectedError,
} from './video-provider.port';

const HANDLED_EVENTS = new Set<string>([
  'room_started',
  'room_finished',
  'participant_joined',
  'participant_left',
]);

function isNotFound(error: unknown): boolean {
  return (
    error instanceof ServerError &&
    (error.status === 404 || error.code === 'not_found')
  );
}

export interface ILiveKitProviderConfig {
  /** Client-facing URL, e.g. wss://project.livekit.cloud. */
  url: string;
  apiKey: string;
  apiSecret: string;
}

/** The LiveKit server API is served over http(s) on the same host. */
export function toLiveKitApiUrl(clientUrl: string): string {
  return clientUrl.replace(/^wss:/i, 'https:').replace(/^ws:/i, 'http:');
}

/**
 * LiveKit implementation of the provider port. Works against LiveKit Cloud or
 * a self-hosted server: only the URL and keys differ. The key and secret stay
 * inside this class and are never logged or returned.
 */
export class LiveKitVideoProvider extends VideoProvider {
  readonly name = 'livekit';
  readonly clientUrl: string;

  private readonly apiKey: string;
  private readonly apiSecret: string;
  private readonly rooms: RoomServiceClient;
  private readonly webhooks: WebhookReceiver;

  constructor(config: ILiveKitProviderConfig) {
    super();
    this.clientUrl = config.url;
    this.apiKey = config.apiKey;
    this.apiSecret = config.apiSecret;
    this.rooms = new RoomServiceClient(
      toLiveKitApiUrl(config.url),
      config.apiKey,
      config.apiSecret,
    );
    this.webhooks = new WebhookReceiver(config.apiKey, config.apiSecret);
  }

  /**
   * Creates the room with the consultation limits. Deployments should turn
   * room auto-create off where they can (self-hosted: `room.auto_create:
   * false`; LiveKit Cloud: verify whether the project exposes an equivalent),
   * so a join can only land in a room this method created. With auto-create
   * off, this must run before the first token for a room is issued.
   */
  async ensureRoom(
    roomName: string,
    options: IVideoRoomOptions,
  ): Promise<void> {
    // createRoom returns the existing room when the name is already in use.
    await this.rooms.createRoom({
      name: roomName,
      maxParticipants: options.maxParticipants,
      emptyTimeout: options.emptyTimeoutSeconds,
      departureTimeout: options.departureTimeoutSeconds,
    });
  }

  async issueToken(request: IVideoTokenRequest): Promise<string> {
    const token = new AccessToken(this.apiKey, this.apiSecret, {
      identity: request.identity,
      ttl: request.ttlSeconds,
    });
    token.addGrant({
      roomJoin: true,
      room: request.roomName,
      canPublish: true,
      // Supersedes canPublish: camera and microphone only, no screen share.
      canPublishSources: [TrackSource.CAMERA, TrackSource.MICROPHONE],
      canSubscribe: true,
      // No in-call data channel in v1: keeps health data out of it.
      canPublishData: false,
    });
    // Removing a participant or deleting a room does not revoke an unexpired
    // token, and a join may auto-create a missing room. The room limits ride
    // in the token so an auto-created room still gets them.
    token.roomConfig = new RoomConfiguration({
      maxParticipants: request.room.maxParticipants,
      emptyTimeout: request.room.emptyTimeoutSeconds,
      departureTimeout: request.room.departureTimeoutSeconds,
    });
    return token.toJwt();
  }

  async isParticipantConnected(
    roomName: string,
    identity: string,
  ): Promise<boolean> {
    try {
      const participant = await this.rooms.getParticipant(roomName, identity);
      return (
        participant.state === ParticipantInfo_State.JOINED ||
        participant.state === ParticipantInfo_State.ACTIVE
      );
    } catch (error) {
      if (isNotFound(error)) return false;
      throw error;
    }
  }

  /**
   * LiveKit signs each webhook with a JWT (issuer = our API key, HS256 with
   * our secret) whose `sha256` claim is the hash of the exact body. The
   * receiver checks signature, expiry and hash; any failure is a rejection.
   */
  async verifyWebhook(
    rawBody: string,
    authHeader: string | undefined,
  ): Promise<IVideoProviderEvent> {
    if (!authHeader) throw new VideoWebhookRejectedError();
    let event: Awaited<ReturnType<WebhookReceiver['receive']>>;
    try {
      event = await this.webhooks.receive(rawBody, authHeader);
    } catch {
      throw new VideoWebhookRejectedError();
    }
    if (!event.id) throw new VideoWebhookRejectedError();
    const roomName = event.room?.name ?? '';
    return {
      id: event.id,
      // Events without a room (ingress, egress) are verified but not handled.
      kind:
        roomName && HANDLED_EVENTS.has(event.event)
          ? (event.event as VideoProviderEventKind)
          : null,
      roomName,
      identity: event.participant?.identity || null,
    };
  }

  async removeParticipant(roomName: string, identity: string): Promise<void> {
    try {
      await this.rooms.removeParticipant(roomName, identity);
    } catch (error) {
      if (!isNotFound(error)) throw error;
    }
  }

  async deleteRoom(roomName: string): Promise<void> {
    try {
      await this.rooms.deleteRoom(roomName);
    } catch (error) {
      if (!isNotFound(error)) throw error;
    }
  }
}
