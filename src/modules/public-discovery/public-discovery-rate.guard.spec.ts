import { ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { AuthRateLimitService } from '../auth/challenges/auth-rate-limit.service';

import { PublicDiscoveryRateGuard } from './public-discovery-rate.guard';

describe('PublicDiscoveryRateGuard', () => {
  const consumeWithCleanup = jest.fn();
  const headers = new Map<string, string>();
  const guard = new PublicDiscoveryRateGuard(
    { consumeWithCleanup } as unknown as AuthRateLimitService,
    { get: () => '10.0.0.0/8' } as unknown as ConfigService,
  );
  const context = (
    path: string,
    peer = '192.0.2.10',
    forwarded?: string,
  ): ExecutionContext =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({
          method: 'GET',
          path,
          socket: { remoteAddress: peer },
          headers: { ['x-forwarded-for']: forwarded },
        }),
        getResponse: () => ({
          setHeader: (name: string, value: string) => headers.set(name, value),
        }),
      }),
    }) as ExecutionContext;

  beforeEach(() => {
    consumeWithCleanup.mockReset();
    headers.clear();
    consumeWithCleanup.mockResolvedValue({
      allowed: true,
      hits: 1,
      retryAfterSeconds: 0,
    });
  });

  it('charges the same identity and scope for visible, hidden, and missing resources', async () => {
    for (const id of ['visible', 'hidden', 'missing']) {
      await expect(
        guard.canActivate(context(`/api/public/professionals/${id}`)),
      ).resolves.toBe(true);
    }
    expect(consumeWithCleanup.mock.calls).toEqual(
      Array.from({ length: 3 }, () => [
        'public-discovery:ip',
        '192.0.2.10',
        60,
        60,
      ]),
    );
    expect(headers.get('RateLimit-Limit')).toBe('60');
    expect(headers.get('RateLimit-Remaining')).toBe('59');
  });

  it('does not trust a caller-supplied forwarding header from an untrusted peer', async () => {
    await guard.canActivate(
      context('/api/public/specialities', '192.0.2.10', '198.51.100.3'),
    );
    expect(consumeWithCleanup).toHaveBeenCalledWith(
      'public-discovery:ip',
      '192.0.2.10',
      60,
      60,
    );
  });

  it('uses the first untrusted hop behind a configured proxy', async () => {
    await guard.canActivate(
      context('/api/public/specialities', '10.0.0.2', '203.0.113.4, 10.0.0.1'),
    );
    expect(consumeWithCleanup).toHaveBeenCalledWith(
      'public-discovery:ip',
      '203.0.113.4',
      60,
      60,
    );
  });

  it('returns a state-independent 429 with bounded rate headers', async () => {
    consumeWithCleanup.mockResolvedValue({
      allowed: false,
      hits: 61,
      retryAfterSeconds: 12,
    });
    await expect(
      guard.canActivate(
        context('/api/public/professionals/missing/availability'),
      ),
    ).rejects.toMatchObject({ status: 429 });
    expect(headers.get('RateLimit-Remaining')).toBe('0');
    expect(headers.get('Retry-After')).toBe('12');
  });

  it('does not charge protected or unrelated routes', async () => {
    await expect(
      guard.canActivate(context('/api/professionals/me')),
    ).resolves.toBe(true);
    await expect(guard.canActivate(context('/health'))).resolves.toBe(true);
    expect(consumeWithCleanup).not.toHaveBeenCalled();
  });
});
