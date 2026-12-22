import { createHash } from 'crypto';

import { ConfigService } from '@nestjs/config';
import {
  AccessToken,
  ParticipantInfo_State,
  ServerError,
} from 'livekit-server-sdk';

import { CONSULTATION_TOKEN_TTL_SECONDS } from '../consultation.constants';

import { FakeVideoProvider } from './fake-video.provider';
import {
  LiveKitVideoProvider,
  toLiveKitApiUrl,
} from './livekit-video.provider';
import { createVideoProvider } from './video-provider.factory';
import { VideoWebhookRejectedError } from './video-provider.port';

// Mirrors ConfigService.get with a dotted path over nested values.
const configFor = (values: Record<string, unknown>) =>
  ({
    get: (path: string) =>
      path
        .split('.')
        .reduce<unknown>(
          (node, key) => (node as Record<string, unknown> | undefined)?.[key],
          values,
        ),
  }) as unknown as ConfigService;

const SECRET = 'a-secret-that-is-long-enough-for-hs256-signing';

const ROOM = {
  maxParticipants: 2,
  emptyTimeoutSeconds: 120,
  departureTimeoutSeconds: 120,
};

const consultation = (
  overrides: Record<string, unknown> = {},
  livekit: Record<string, unknown> = {},
) => ({
  consultation: {
    videoEnabled: true,
    provider: 'livekit',
    livekit: {
      url: 'wss://example.livekit.cloud',
      apiKey: 'devkey',
      apiSecret: SECRET,
      ...livekit,
    },
    ...overrides,
  },
});

describe('createVideoProvider', () => {
  it('returns a provider that refuses every call while video is disabled', () => {
    const provider = createVideoProvider(
      configFor({ consultation: { videoEnabled: false } }),
    );

    expect(provider.name).toBe('disabled');
    expect(() =>
      provider.issueToken({
        roomName: 'r',
        identity: 'i',
        ttlSeconds: 1,
        room: ROOM,
      }),
    ).toThrow('disabled');
  });

  it('builds LiveKit from configuration', () => {
    expect(createVideoProvider(configFor(consultation()))).toBeInstanceOf(
      LiveKitVideoProvider,
    );
  });

  it.each(['url', 'apiKey', 'apiSecret'])(
    'fails at boot when the LiveKit %s is missing',
    (field) => {
      expect(() =>
        createVideoProvider(configFor(consultation({}, { [field]: '' }))),
      ).toThrow('LIVEKIT_URL');
    },
  );

  it('rejects a non-websocket LiveKit URL', () => {
    expect(() =>
      createVideoProvider(
        configFor(consultation({}, { url: 'https://example.com' })),
      ),
    ).toThrow('wss://');
  });

  it('allows the fake provider outside production only', () => {
    expect(
      createVideoProvider(
        configFor({
          ...consultation({ provider: 'fake' }),
          env: 'development',
        }),
      ),
    ).toBeInstanceOf(FakeVideoProvider);
    expect(() =>
      createVideoProvider(
        configFor({ ...consultation({ provider: 'fake' }), env: 'production' }),
      ),
    ).toThrow('production');
  });

  it('rejects an unknown provider', () => {
    expect(() =>
      createVideoProvider(configFor(consultation({ provider: 'zoom' }))),
    ).toThrow('livekit');
  });
});

describe('LiveKitVideoProvider', () => {
  const decode = (jwt: string) =>
    JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString('utf8'));

  it('derives the server API URL from the client URL', () => {
    expect(toLiveKitApiUrl('wss://a.livekit.cloud')).toBe(
      'https://a.livekit.cloud',
    );
    expect(toLiveKitApiUrl('ws://localhost:7880')).toBe(
      'http://localhost:7880',
    );
  });

  const mint = () =>
    createVideoProvider(configFor(consultation())).issueToken({
      roomName: 'oh_room',
      identity: 'participant-1',
      ttlSeconds: CONSULTATION_TOKEN_TTL_SECONDS,
      room: ROOM,
    });

  it('mints a room-scoped token with camera and microphone publishing only', async () => {
    const jwt = await mint();
    const claims = decode(jwt);

    expect(claims.sub).toBe('participant-1');
    expect(CONSULTATION_TOKEN_TTL_SECONDS).toBeLessThanOrEqual(120);
    expect(claims.exp - claims.nbf).toBe(CONSULTATION_TOKEN_TTL_SECONDS);
    expect(claims.video).toEqual({
      roomJoin: true,
      room: 'oh_room',
      canPublish: true,
      canPublishSources: ['camera', 'microphone'],
      canSubscribe: true,
      canPublishData: false,
    });
    expect(jwt).not.toContain(SECRET);
  });

  it('grants no admin, record, ingress, hidden or metadata rights', async () => {
    const claims = decode(await mint());

    for (const grant of [
      'roomAdmin',
      'roomCreate',
      'roomList',
      'roomRecord',
      'ingressAdmin',
      'hidden',
      'recorder',
      'agent',
      'canUpdateOwnMetadata',
    ]) {
      expect(claims.video).not.toHaveProperty(grant);
    }
    expect(claims).not.toHaveProperty('sip');
    // Nothing identifying travels with the token.
    expect(claims).not.toHaveProperty('name');
    expect(claims).not.toHaveProperty('metadata');
    expect(claims).not.toHaveProperty('attributes');
  });

  it('carries the room limits so an auto-created room still gets them', async () => {
    const claims = decode(await mint());

    expect(claims.roomConfig).toMatchObject({
      maxParticipants: 2,
      emptyTimeout: 120,
      departureTimeout: 120,
    });
    expect(claims.roomConfig.name).toBeFalsy();
    expect(claims.roomConfig.metadata).toBeFalsy();
    expect(claims.roomConfig.egress).toBeUndefined();
  });

  describe('isParticipantConnected', () => {
    const withRooms = (getParticipant: jest.Mock) => {
      const provider = createVideoProvider(
        configFor(consultation()),
      ) as LiveKitVideoProvider;
      // The room service is the network boundary; stub only that.
      (provider as unknown as { rooms: unknown }).rooms = { getParticipant };
      return provider;
    };

    it.each([
      [ParticipantInfo_State.JOINED, true],
      [ParticipantInfo_State.ACTIVE, true],
      [ParticipantInfo_State.JOINING, false],
      [ParticipantInfo_State.DISCONNECTED, false],
    ])('maps participant state %s to %s', async (state, expected) => {
      const getParticipant = jest.fn().mockResolvedValue({ state });

      await expect(
        withRooms(getParticipant).isParticipantConnected('oh_room', 'p-1'),
      ).resolves.toBe(expected);
      expect(getParticipant).toHaveBeenCalledWith('oh_room', 'p-1');
    });

    it('treats an unknown room or identity as not connected', async () => {
      const getParticipant = jest
        .fn()
        .mockRejectedValue(
          new ServerError('not_found', 'participant not found', 404),
        );

      await expect(
        withRooms(getParticipant).isParticipantConnected('oh_room', 'p-1'),
      ).resolves.toBe(false);
    });

    it('surfaces a provider outage instead of guessing', async () => {
      const getParticipant = jest
        .fn()
        .mockRejectedValue(new ServerError('internal', 'boom', 500));

      await expect(
        withRooms(getParticipant).isParticipantConnected('oh_room', 'p-1'),
      ).rejects.toThrow('boom');
    });
  });

  describe('verifyWebhook (signed exactly as LiveKit signs it)', () => {
    const body = JSON.stringify({
      event: 'participant_joined',
      id: 'EV_1',
      createdAt: '1797108236',
      room: { sid: 'RM_1', name: 'oh_room' },
      participant: { sid: 'PA_1', identity: 'participant-1', name: '' },
    });

    // LiveKit's server signs a JWT with our key and secret whose `sha256`
    // claim is the base64 SHA-256 of the exact body.
    const sign = async (
      payload: string,
      options: { secret?: string; key?: string; ttl?: number } = {},
    ) => {
      const token = new AccessToken(
        options.key ?? 'devkey',
        options.secret ?? SECRET,
        { ttl: options.ttl ?? 300 },
      );
      token.sha256 = createHash('sha256').update(payload).digest('base64');
      return token.toJwt();
    };
    const provider = () => createVideoProvider(configFor(consultation()));

    afterEach(() => jest.useRealTimers());

    it('accepts a valid signature and keeps only the trusted fields', async () => {
      await expect(
        provider().verifyWebhook(body, await sign(body)),
      ).resolves.toEqual({
        id: 'EV_1',
        kind: 'participant_joined',
        roomName: 'oh_room',
        identity: 'participant-1',
      });
    });

    it.each([
      ['a missing header', async () => undefined],
      ['a garbage header', async () => 'not-a-jwt'],
      ['a different secret', () => sign(body, { secret: SECRET + 'x' })],
      ['a different key (issuer)', () => sign(body, { key: 'otherkey' })],
      ['a hash of another body', () => sign(body.replace('EV_1', 'EV_2'))],
    ])('rejects %s', async (_label, header) => {
      await expect(
        provider().verifyWebhook(body, await header()),
      ).rejects.toBeInstanceOf(VideoWebhookRejectedError);
    });

    it('rejects a tampered body', async () => {
      const header = await sign(body);

      await expect(
        provider().verifyWebhook(body.replace('oh_room', 'oh_other'), header),
      ).rejects.toBeInstanceOf(VideoWebhookRejectedError);
    });

    it('rejects a stale signature', async () => {
      const header = await sign(body, { ttl: 60 });
      jest.useFakeTimers({ now: Date.now() + 10 * 60_000 });

      await expect(
        provider().verifyWebhook(body, header),
      ).rejects.toBeInstanceOf(VideoWebhookRejectedError);
    });

    it('verifies but does not handle other event kinds', async () => {
      const other = body.replace('participant_joined', 'track_published');

      await expect(
        provider().verifyWebhook(other, await sign(other)),
      ).resolves.toMatchObject({ kind: null });
    });
  });

  it('treats an already-missing room as deleted', async () => {
    const provider = createVideoProvider(configFor(consultation()));
    const deleteRoom = jest
      .fn()
      .mockRejectedValue(new ServerError('not_found', 'room not found', 404));
    (provider as unknown as { rooms: unknown }).rooms = { deleteRoom };

    await expect(provider.deleteRoom('oh_room')).resolves.toBeUndefined();
  });
});
