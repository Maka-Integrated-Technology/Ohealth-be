import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

import {
  INestApplication,
  UnauthorizedException,
  ValidationPipe,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import * as express from 'express';
import * as request from 'supertest';
import type { ApiTransport } from '../packages/api-client/src/core/types';
import { createApiClient } from '../packages/api-client/src/generated/client';
import { PathsApiAuthBrowserLoginMfaVerifyPostParametersHeaderXOHealthClient } from '../packages/api-client/src/generated/schema';

import { GlobalExceptionFilter } from '../src/common/exceptions/filters/global-exception.filter';
import { AuthController } from '../src/modules/auth/auth.controller';
import { AuthService } from '../src/modules/auth/auth.service';
import { AuthAbuseGuard } from '../src/modules/auth/challenges/auth-abuse.guard';
import { AuthRateLimitService } from '../src/modules/auth/challenges/auth-rate-limit.service';
import { BrowserSessionConfig } from '../src/modules/auth/browser/browser-session.config';
import { BrowserSessionController } from '../src/modules/auth/browser/browser-session.controller';
import { BrowserSessionCookieService } from '../src/modules/auth/browser/browser-session-cookie.service';
import { BrowserSessionGuard } from '../src/modules/auth/browser/browser-session.guard';
import { BrowserSessionTransportService } from '../src/modules/auth/browser/browser-session-transport.service';
import { OAuthConsumer } from '../src/modules/auth/oauth/oauth.enums';
import { CompleteGoogleOAuthDto } from '../src/modules/auth/oauth/oauth.dto';

describe('Browser session transport (e2e)', () => {
  let app: INestApplication;
  const origin = 'https://app.ohealth.example';
  const chromeBin = process.env.CHROME_BIN ?? '/usr/bin/google-chrome';
  const oldCredential = 'a'.repeat(43);
  const newCredential = 'b'.repeat(43);
  const expiresAt = new Date(Date.now() + 60_000);
  const response = {
    message: 'Login success',
    access_token: 'short-lived-access-token',
    session_id: '550e8400-e29b-41d4-a716-446655440000',
    session_expires_at: expiresAt,
    account_context: {
      account: { id: 'user-id', email: 'user@example.test' },
      capabilities: [],
    },
  };
  const transport = {
    verifySignup: jest.fn(),
    verifyLogin: jest.fn(),
    refresh: jest.fn(),
    logout: jest.fn(),
    completeGoogle: jest.fn(),
  };
  const oauth = { complete: jest.fn() };
  const mobileAuth = { refreshToken: jest.fn() };
  const browserOAuthTransport = new BrowserSessionTransportService(
    {} as never,
    oauth as never,
  );
  const rates = {
    consume: jest.fn().mockResolvedValue({
      allowed: true,
      hits: 1,
      retryAfterSeconds: 0,
    }),
  };
  const logger = {
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  };
  let config: ConfigService;

  beforeAll(async () => {
    config = new ConfigService({
      NODE_ENV: 'production',
      AUTH_BROWSER_SESSION_ENABLED: 'true',
      cors: { origins: [origin] },
    });
    const module = await Test.createTestingModule({
      controllers: [BrowserSessionController, AuthController],
      providers: [
        BrowserSessionConfig,
        BrowserSessionCookieService,
        BrowserSessionGuard,
        AuthAbuseGuard,
        { provide: ConfigService, useValue: config },
        { provide: AuthRateLimitService, useValue: rates },
        { provide: BrowserSessionTransportService, useValue: transport },
        { provide: AuthService, useValue: mobileAuth },
        { provide: WINSTON_MODULE_NEST_PROVIDER, useValue: logger },
        { provide: APP_FILTER, useClass: GlobalExceptionFilter },
      ],
    }).compile();
    app = module.createNestApplication();
    const http = app.getHttpAdapter().getInstance() as express.Express;
    http.use(
      '/generated-client',
      express.static(join(process.cwd(), 'packages/api-client/dist')),
    );
    http.get('/browser-acceptance', (_req, res) => {
      res.type('html').send(browserAcceptancePage());
    });
    app.enableCors({ origin: [origin], credentials: true });
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
    await app.listen(0, '127.0.0.1');
  });

  beforeEach(() => {
    jest.clearAllMocks();
    transport.verifyLogin.mockResolvedValue({
      response,
      refreshCredential: oldCredential,
      sessionExpiresAt: expiresAt,
      issuedSession: true,
    });
    transport.verifySignup.mockResolvedValue({
      response,
      refreshCredential: oldCredential,
      sessionExpiresAt: expiresAt,
    });
    transport.refresh.mockResolvedValue({
      response,
      refreshCredential: newCredential,
      sessionExpiresAt: expiresAt,
    });
    transport.logout.mockResolvedValue({ message: 'logout success' });
    mobileAuth.refreshToken.mockResolvedValue({
      status_code: 200,
      message: 'Token refreshed',
      data: {
        access_token: 'mobile-access-token',
        refresh_token: 'n'.repeat(43),
      },
    });
    oauth.complete.mockResolvedValue({
      ...response,
      refresh_token: oldCredential,
    });
    transport.completeGoogle.mockImplementation(
      (payload: CompleteGoogleOAuthDto) =>
        browserOAuthTransport.completeGoogle(payload),
    );
  });

  afterAll(async () => app?.close());

  it('issues the secure cookie without exposing the refresh credential', async () => {
    const result = await request(app.getHttpServer())
      .post('/api/auth/browser/login/verify')
      .set('Origin', origin)
      .set('X-OHealth-Client', 'browser')
      .send({
        challenge_id: '550e8400-e29b-41d4-a716-446655440000',
        code: '123456',
      })
      .expect(200);

    expect(JSON.stringify(result.body)).not.toContain(oldCredential);
    expect(result.body).not.toHaveProperty('refresh_token');
    expect(result.headers['set-cookie']?.[0]).toEqual(
      expect.stringContaining(`__Host-ohealth_refresh=${oldCredential}`),
    );
    expect(result.headers['set-cookie']?.[0]).toEqual(
      expect.stringContaining('Path=/'),
    );
    expect(result.headers['set-cookie']?.[0]).toEqual(
      expect.stringContaining('HttpOnly'),
    );
    expect(result.headers['set-cookie']?.[0]).toEqual(
      expect.stringContaining('Secure'),
    );
    expect(result.headers['set-cookie']?.[0]).toEqual(
      expect.stringContaining('SameSite=Strict'),
    );
  });

  it('runs generated browser operations over HTTP with cookie custody and forbidden-header rejection', async () => {
    let cookie = '';
    const wireRequests: Array<{
      operationId: string;
      body: unknown;
      headers: Headers;
    }> = [];
    const httpTransport: ApiTransport = async (operation) => {
      const headers = new Headers(operation.headers);
      headers.set('Origin', origin);
      if (cookie) headers.set('Cookie', cookie);
      if (operation.body !== undefined) {
        headers.set('Content-Type', operation.mediaType ?? 'application/json');
      }
      wireRequests.push({
        operationId: operation.operationId,
        body: operation.body,
        headers: new Headers(headers),
      });
      const response = await fetch(operation.url, {
        method: operation.method,
        headers,
        body:
          operation.body === undefined
            ? undefined
            : JSON.stringify(operation.body),
      });
      const setCookie = response.headers.get('set-cookie');
      if (setCookie) cookie = setCookie.split(';', 1)[0];
      return {
        status: response.status,
        data: await response.json(),
        headers: Object.fromEntries(response.headers),
      };
    };
    const client = createApiClient({
      baseUrl: await app.getUrl(),
      transport: httpTransport,
      getHeaders: () => ({ Origin: 'https://attacker.example' }),
    });
    const headerParameters = {
      'X-OHealth-Client':
        PathsApiAuthBrowserLoginMfaVerifyPostParametersHeaderXOHealthClient.browser,
    };

    const login = await client.BrowserSessionController_verifyLogin({
      headerParameters,
      body: {
        challenge_id: '550e8400-e29b-41d4-a716-446655440000',
        code: '123456',
      },
    });
    expect(login).not.toHaveProperty('refresh_token');
    expect(cookie).toBe(`__Host-ohealth_refresh=${oldCredential}`);

    const refresh = await client.BrowserSessionController_refresh({
      headerParameters,
    });
    expect(refresh).not.toHaveProperty('refresh_token');
    expect(cookie).toBe(`__Host-ohealth_refresh=${newCredential}`);
    expect(transport.refresh).toHaveBeenCalledWith(oldCredential);
    expect(wireRequests[1].body).toBeUndefined();
    expect(wireRequests[1].headers.get('authorization')).toBeNull();
    expect(wireRequests[1].headers.get('origin')).toBe(origin);

    await expect(
      client.BrowserSessionController_refresh({
        headerParameters,
        headers: { Authorization: 'Bearer forbidden' },
      }),
    ).rejects.toMatchObject({ status: 400 });
    expect(transport.refresh).toHaveBeenCalledTimes(1);
  });

  it('runs the generated mobile refresh operation over HTTP with JSON credential custody', async () => {
    const credential = 'm'.repeat(43);
    const wireRequests: Array<{ body: unknown; headers: Headers }> = [];
    const httpTransport: ApiTransport = async (operation) => {
      const headers = new Headers(operation.headers);
      if (operation.body !== undefined) {
        headers.set('Content-Type', operation.mediaType ?? 'application/json');
      }
      wireRequests.push({
        body: operation.body,
        headers: new Headers(headers),
      });
      const response = await fetch(operation.url, {
        method: operation.method,
        headers,
        body:
          operation.body === undefined
            ? undefined
            : JSON.stringify(operation.body),
      });
      return { status: response.status, data: await response.json() };
    };
    const client = createApiClient({
      baseUrl: await app.getUrl(),
      transport: httpTransport,
    });
    const refreshed = await client.AuthController_refreshToken({
      body: { refresh_token: credential },
    });
    expect(refreshed.data.refresh_token).toBe('n'.repeat(43));
    expect(mobileAuth.refreshToken).toHaveBeenCalledWith({
      refresh_token: credential,
    });
    expect(wireRequests[0].body).toEqual({ refresh_token: credential });
    expect(wireRequests[0].headers.get('content-type')).toBe(
      'application/json',
    );
    expect(wireRequests[0].headers.get('cookie')).toBeNull();
    expect(wireRequests[0].headers.get('authorization')).toBeNull();
    expect(wireRequests[0].headers.get('x-ohealth-client')).toBeNull();

    await expect(
      client.AuthController_refreshToken({
        body: { refresh_token: 'invalid' },
      }),
    ).rejects.toMatchObject({ status: 400 });
    expect(mobileAuth.refreshToken).toHaveBeenCalledTimes(1);
  });

  (existsSync(chromeBin) ? it : it.skip)(
    'runs generated browser operations in real Chrome with user-agent cookie and Origin handling',
    async () => {
      const profile = mkdtempSync(join(tmpdir(), 'ohealth-chrome-163-'));
      config.set('NODE_ENV', 'development');
      const browserOrigin = await app.getUrl();
      config.set('cors.origins', [origin, browserOrigin]);
      try {
        const result = await promisify(execFile)(
          chromeBin,
          [
            '--headless=new',
            '--no-sandbox',
            '--disable-gpu',
            '--disable-dev-shm-usage',
            '--no-first-run',
            '--virtual-time-budget=10000',
            '--dump-dom',
            `--user-data-dir=${profile}`,
            `${browserOrigin}/browser-acceptance`,
          ],
          { encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 },
        );
        expect(result.stdout).toContain('data-result="pass"');
        expect(transport.refresh).toHaveBeenCalledWith(oldCredential);
        expect(transport.refresh).toHaveBeenCalledTimes(1);
      } finally {
        config.set('NODE_ENV', 'production');
        config.set('cors.origins', [origin]);
        rmSync(profile, { recursive: true, force: true });
      }
    },
    45000,
  );

  it('uses the same browser presentation for contact verification', async () => {
    const result = await request(app.getHttpServer())
      .post('/api/auth/browser/verify')
      .set('Origin', origin)
      .set('X-OHealth-Client', 'browser')
      .send({
        challenge_id: '550e8400-e29b-41d4-a716-446655440000',
        code: '123456',
      })
      .expect(200);

    expect(transport.verifySignup).toHaveBeenCalled();
    expect(JSON.stringify(result.body)).not.toContain(oldCredential);
    expect(result.headers['set-cookie']?.[0]).toContain(
      `__Host-ohealth_refresh=${oldCredential}`,
    );
  });

  it('completes web Google OAuth with cookie-only refresh custody', async () => {
    const result = await browserPost('/api/auth/browser/oauth/google/complete')
      .send({
        transaction_id: '17d36477-ae70-4ac6-b557-d584bc840ad1',
        transaction_token: 't'.repeat(43),
        id_token: 'signed-google-token',
      })
      .expect(200);

    expect(result.body).not.toHaveProperty('refresh_token');
    expect(JSON.stringify(result.body)).not.toContain(oldCredential);
    expect(result.headers['set-cookie']?.[0]).toContain(
      `__Host-ohealth_refresh=${oldCredential}`,
    );
    expect(oauth.complete).toHaveBeenCalledWith(
      expect.objectContaining({
        transaction_id: '17d36477-ae70-4ac6-b557-d584bc840ad1',
      }),
      OAuthConsumer.WEB,
    );
  });

  it('returns Google contact verification without issuing a cookie', async () => {
    oauth.complete.mockResolvedValueOnce({
      message: 'Contact verification required.',
      error_code: 'OAUTH_CONTACT_VERIFICATION_REQUIRED',
      challenge_id: '17d36477-ae70-4ac6-b557-d584bc840ad1',
      resend_after_seconds: 60,
      expires_in_seconds: 600,
    });
    const result = await browserPost('/api/auth/browser/oauth/google/complete')
      .send({
        transaction_id: '17d36477-ae70-4ac6-b557-d584bc840ad1',
        transaction_token: 't'.repeat(43),
        id_token: 'signed-google-token',
      })
      .expect(202);

    expect(result.headers['set-cookie']).toBeUndefined();
    expect(result.body.error_code).toBe('OAUTH_CONTACT_VERIFICATION_REQUIRED');
  });

  it('passes through Google link completion without replacing the session cookie', async () => {
    oauth.complete.mockResolvedValueOnce({
      message: 'Google identity linked.',
    });
    const result = await browserPost('/api/auth/browser/oauth/google/complete')
      .send({
        transaction_id: '17d36477-ae70-4ac6-b557-d584bc840ad1',
        transaction_token: 't'.repeat(43),
        id_token: 'signed-google-token',
      })
      .expect(200);

    expect(result.body).toEqual({ message: 'Google identity linked.' });
    expect(result.headers['set-cookie']).toBeUndefined();
  });

  it('rotates only the approved browser cookie', async () => {
    const result = await browserPost('/api/auth/browser/refresh')
      .set('Cookie', `__Host-ohealth_refresh=${oldCredential}`)
      .expect(200);

    expect(transport.refresh).toHaveBeenCalledWith(oldCredential);
    expect(JSON.stringify(result.body)).not.toContain(newCredential);
    expect(result.headers['set-cookie']?.[0]).toContain(
      `__Host-ohealth_refresh=${newCredential}`,
    );
  });

  it.each([
    '',
    '__Host-ohealth_refresh=short',
    `__Host-ohealth_refresh=${oldCredential}; __Host-ohealth_refresh=${oldCredential}`,
    `refresh_token=${oldCredential}`,
  ])('returns 401 and clears an invalid cookie %#', async (cookie) => {
    const result = await browserPost('/api/auth/browser/refresh')
      .set('Cookie', cookie || 'theme=dark')
      .expect(401);
    expect(result.headers['set-cookie']?.[0]).toContain(
      '__Host-ohealth_refresh=;',
    );
    expect(transport.refresh).not.toHaveBeenCalled();
  });

  it('clears a valid-shaped cookie rejected by canonical rotation', async () => {
    transport.refresh.mockRejectedValueOnce(new UnauthorizedException());
    const result = await browserPost('/api/auth/browser/refresh')
      .set('Cookie', `__Host-ohealth_refresh=${oldCredential}`)
      .expect(401);
    expect(result.headers['set-cookie']?.[0]).toContain(
      '__Host-ohealth_refresh=;',
    );
  });

  it('revokes server-side state before clearing the cookie', async () => {
    const result = await browserPost('/api/auth/browser/logout')
      .set('Cookie', `__Host-ohealth_refresh=${oldCredential}`)
      .expect(200);
    expect(transport.logout).toHaveBeenCalledWith(oldCredential);
    expect(result.headers['set-cookie']?.[0]).toContain(
      '__Host-ohealth_refresh=;',
    );
  });

  it.each([undefined, 'null', '*', 'https://app.ohealth.example.evil.test'])(
    'rejects origin %s',
    async (candidate) => {
      let call = request(app.getHttpServer())
        .post('/api/auth/browser/refresh')
        .set('X-OHealth-Client', 'browser')
        .set('Cookie', `__Host-ohealth_refresh=${oldCredential}`);
      if (candidate !== undefined) call = call.set('Origin', candidate);
      await call.expect(403);
    },
  );

  it.each([undefined, 'mobile', 'Browser'])(
    'rejects browser client header %s',
    async (candidate) => {
      let call = request(app.getHttpServer())
        .post('/api/auth/browser/refresh')
        .set('Origin', origin)
        .set('Cookie', `__Host-ohealth_refresh=${oldCredential}`);
      if (candidate !== undefined) {
        call = call.set('X-OHealth-Client', candidate);
      }
      await call.expect(403);
    },
  );

  it.each([
    (call: request.Test) => call.send({ refresh_token: oldCredential }),
    (call: request.Test) => call.query({ refresh_token: oldCredential }),
    (call: request.Test) =>
      call.set('Authorization', `Bearer ${oldCredential}`),
  ])('rejects non-cookie credential transport', async (mutate) => {
    const call = mutate(
      browserPost('/api/auth/browser/refresh').set(
        'Cookie',
        `__Host-ohealth_refresh=${oldCredential}`,
      ),
    );
    await call.expect(400);
    expect(transport.refresh).not.toHaveBeenCalled();
  });

  it('does not expose a rejected query credential through the production exception filter', async () => {
    const credential = 'q'.repeat(43);
    const result = await browserPost('/api/auth/browser/refresh')
      .query({ refresh_token: credential })
      .set('Cookie', `__Host-ohealth_refresh=${oldCredential}`)
      .expect(400);

    expect(result.body.path).toBe('/api/auth/browser/refresh');
    expect(JSON.stringify(result.body)).not.toContain(credential);
    expect(JSON.stringify(logger.warn.mock.calls)).not.toContain(credential);
    expect(JSON.stringify(logger.error.mock.calls)).not.toContain(credential);
  });

  it('rejects non-JSON browser request bodies', async () => {
    await browserPost('/api/auth/browser/refresh')
      .set('Cookie', `__Host-ohealth_refresh=${oldCredential}`)
      .set('Content-Type', 'text/plain')
      .send('{}')
      .expect(415);
    expect(transport.refresh).not.toHaveBeenCalled();
  });

  it('permits a valid CORS preflight and varies by origin', async () => {
    const result = await request(app.getHttpServer())
      .options('/api/auth/browser/refresh')
      .set('Origin', origin)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'x-ohealth-client')
      .expect(204);
    expect(result.headers['access-control-allow-origin']).toBe(origin);
    expect(result.headers.vary).toContain('Origin');
  });

  function browserPost(path: string): request.Test {
    return request(app.getHttpServer())
      .post(path)
      .set('Origin', origin)
      .set('X-OHealth-Client', 'browser');
  }

  function browserAcceptancePage(): string {
    return `<!doctype html><html><body data-result="pending"><script type="module">
      import { createApiClient, PathsApiAuthBrowserLoginMfaVerifyPostParametersHeaderXOHealthClient as ClientHeader } from '/generated-client/index.js';
      const transport = async (operation) => {
        if (Object.keys(operation.headers).some((name) => name.toLowerCase() === 'origin')) throw new Error('caller Origin survived');
        const headers = new Headers(operation.headers);
        if (operation.body !== undefined) headers.set('Content-Type', operation.mediaType || 'application/json');
        const response = await fetch(operation.url, {
          method: operation.method, headers, credentials: 'include',
          body: operation.body === undefined ? undefined : JSON.stringify(operation.body),
        });
        return { status: response.status, data: await response.json() };
      };
      try {
        const client = createApiClient({ baseUrl: location.origin, transport, getHeaders: () => ({ Origin: 'https://attacker.example' }) });
        const headerParameters = { 'X-OHealth-Client': ClientHeader.browser };
        const login = await client.BrowserSessionController_verifyLogin({ headerParameters, body: { challenge_id: '550e8400-e29b-41d4-a716-446655440000', code: '123456' } });
        if ('refresh_token' in login) throw new Error('browser credential in JSON');
        const refreshed = await client.BrowserSessionController_refresh({ headerParameters });
        if ('refresh_token' in refreshed) throw new Error('refresh credential in JSON');
        let forbidden = false;
        try { await client.BrowserSessionController_refresh({ headerParameters, headers: { Authorization: 'Bearer forbidden' } }); }
        catch (error) { forbidden = error.status === 400; }
        if (!forbidden) throw new Error('forbidden Authorization accepted');
        document.body.dataset.result = 'pass';
      } catch (error) { document.body.dataset.result = 'fail'; document.body.textContent = String(error); }
    </script></body></html>`;
  }
});
