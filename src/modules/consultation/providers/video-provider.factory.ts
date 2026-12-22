import { ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { FakeVideoProvider } from './fake-video.provider';
import { LiveKitVideoProvider } from './livekit-video.provider';
import {
  IVideoProviderEvent,
  VideoProvider,
  VideoWebhookRejectedError,
} from './video-provider.port';

/** Stands in while video is switched off, so nothing can reach a vendor. */
class DisabledVideoProvider extends VideoProvider {
  readonly name = 'disabled';
  readonly clientUrl = '';

  ensureRoom(): Promise<void> {
    return this.refuse();
  }
  issueToken(): Promise<string> {
    return this.refuse();
  }
  isParticipantConnected(): Promise<boolean> {
    return this.refuse();
  }
  verifyWebhook(): Promise<IVideoProviderEvent> {
    // Nothing can be verified without keys, so every webhook is rejected.
    return Promise.reject(new VideoWebhookRejectedError());
  }
  removeParticipant(): Promise<void> {
    return this.refuse();
  }
  deleteRoom(): Promise<void> {
    return this.refuse();
  }

  private refuse(): never {
    throw new ServiceUnavailableException('video consultations are disabled');
  }
}

/**
 * Chooses the provider once at boot and fails loudly on a bad combination, so
 * a mistake surfaces at deploy time and not on the first patient's join.
 */
export function createVideoProvider(config: ConfigService): VideoProvider {
  if (!config.get<boolean>('consultation.videoEnabled')) {
    return new DisabledVideoProvider();
  }

  const kind = config.get<string>('consultation.provider') ?? 'livekit';
  if (kind === 'fake') {
    if (config.get<string>('env') === 'production') {
      throw new Error(
        'CONSULTATION_VIDEO_PROVIDER=fake is not allowed in production',
      );
    }
    return new FakeVideoProvider();
  }

  if (kind !== 'livekit') {
    throw new Error(
      `CONSULTATION_VIDEO_PROVIDER must be "livekit" or "fake", got "${kind}"`,
    );
  }

  const url = config.get<string>('consultation.livekit.url');
  const apiKey = config.get<string>('consultation.livekit.apiKey');
  const apiSecret = config.get<string>('consultation.livekit.apiSecret');
  if (!url || !apiKey || !apiSecret) {
    throw new Error(
      'LIVEKIT_URL, LIVEKIT_API_KEY and LIVEKIT_API_SECRET are required when CONSULTATION_VIDEO_ENABLED=true',
    );
  }
  if (!/^wss?:\/\//i.test(url)) {
    throw new Error('LIVEKIT_URL must start with wss:// (or ws:// locally)');
  }
  return new LiveKitVideoProvider({ url, apiKey, apiSecret });
}
