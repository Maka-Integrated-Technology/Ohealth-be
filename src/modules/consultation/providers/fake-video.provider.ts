import { createHash } from 'crypto';

import {
  IVideoProviderEvent,
  IVideoRoomOptions,
  IVideoTokenRequest,
  VideoProvider,
  VideoWebhookRejectedError,
} from './video-provider.port';

const FAKE_SIGNATURE_PREFIX = 'fake-sha256 ';

/**
 * In-memory provider for unit tests, local development and end-to-end runs.
 * Tokens are not real credentials: they only encode what was requested so a
 * test can assert the grants. It is refused in production by the module.
 */
export class FakeVideoProvider extends VideoProvider {
  readonly name = 'fake';
  readonly clientUrl = 'wss://fake-video.invalid';

  readonly rooms = new Map<string, IVideoRoomOptions>();
  /** Every ensureRoom call, in order, including ones that failed. */
  readonly ensured: string[] = [];
  readonly removed: Array<{ roomName: string; identity: string }> = [];
  readonly issued: IVideoTokenRequest[] = [];
  /** `room/identity` pairs a test has marked as connected to the provider. */
  readonly connected = new Set<string>();
  failNext: Error | null = null;
  /** Fails every ensureRoom call while set; token issuance is unaffected. */
  failEnsureRoom: Error | null = null;
  /** Fails every deleteRoom call while set. */
  failDeleteRoom: Error | null = null;
  readonly deleted: string[] = [];

  /**
   * Test helper: a webhook body plus a header that `verifyWebhook` accepts.
   * The real LiveKit signature is exercised in the LiveKit provider spec.
   */
  signWebhook(event: {
    id: string;
    event: string;
    roomName: string;
    identity?: string;
  }): { body: string; authorization: string } {
    const body = JSON.stringify({
      id: event.id,
      event: event.event,
      room: { name: event.roomName },
      ...(event.identity ? { participant: { identity: event.identity } } : {}),
    });
    return { body, authorization: FAKE_SIGNATURE_PREFIX + digest(body) };
  }

  async verifyWebhook(
    rawBody: string,
    authHeader: string | undefined,
  ): Promise<IVideoProviderEvent> {
    if (authHeader !== FAKE_SIGNATURE_PREFIX + digest(rawBody)) {
      throw new VideoWebhookRejectedError();
    }
    const parsed = JSON.parse(rawBody) as {
      id: string;
      event: string;
      room: { name: string };
      participant?: { identity: string };
    };
    const handled = [
      'room_started',
      'room_finished',
      'participant_joined',
      'participant_left',
    ] as const;
    return {
      id: parsed.id,
      kind: (handled as readonly string[]).includes(parsed.event)
        ? (parsed.event as IVideoProviderEvent['kind'])
        : null,
      roomName: parsed.room.name,
      identity: parsed.participant?.identity ?? null,
    };
  }

  async ensureRoom(
    roomName: string,
    options: IVideoRoomOptions,
  ): Promise<void> {
    this.ensured.push(roomName);
    if (this.failEnsureRoom) throw this.failEnsureRoom;
    this.throwIfFailing();
    this.rooms.set(roomName, options);
  }

  async issueToken(request: IVideoTokenRequest): Promise<string> {
    this.throwIfFailing();
    this.issued.push(request);
    return `fake.${request.roomName}.${request.identity}.${request.ttlSeconds}`;
  }

  /** Test helper: simulates a client connecting with its token. */
  connect(roomName: string, identity: string): void {
    this.connected.add(`${roomName}/${identity}`);
  }

  async isParticipantConnected(
    roomName: string,
    identity: string,
  ): Promise<boolean> {
    this.throwIfFailing();
    return this.connected.has(`${roomName}/${identity}`);
  }

  async removeParticipant(roomName: string, identity: string): Promise<void> {
    this.removed.push({ roomName, identity });
    this.connected.delete(`${roomName}/${identity}`);
  }

  async deleteRoom(roomName: string): Promise<void> {
    if (this.failDeleteRoom) throw this.failDeleteRoom;
    this.deleted.push(roomName);
    this.rooms.delete(roomName);
    for (const key of [...this.connected]) {
      if (key.startsWith(`${roomName}/`)) this.connected.delete(key);
    }
  }

  private throwIfFailing(): void {
    if (this.failNext) {
      const error = this.failNext;
      this.failNext = null;
      throw error;
    }
  }
}

function digest(body: string): string {
  return createHash('sha256').update(body).digest('base64');
}
