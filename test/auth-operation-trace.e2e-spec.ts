import {
  INestApplication,
  UnauthorizedException,
  ValidationPipe,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ApiClientError } from '../packages/api-client/src/core/api-client-error';

import { ApiTransport } from '../packages/api-client/src/core/types';
import { createApiClient } from '../packages/api-client/src/generated/client';
import { AuthController } from '../src/modules/auth/auth.controller';
import { AuthService } from '../src/modules/auth/auth.service';
import { BrowserSessionController } from '../src/modules/auth/browser/browser-session.controller';
import { BrowserSessionCookieService } from '../src/modules/auth/browser/browser-session-cookie.service';
import { BrowserSessionGuard } from '../src/modules/auth/browser/browser-session.guard';
import { BrowserSessionTransportService } from '../src/modules/auth/browser/browser-session-transport.service';
import { AuthAbuseGuard } from '../src/modules/auth/challenges/auth-abuse.guard';
import { EmailChangeController } from '../src/modules/auth/email-change/email-change.controller';
import { EmailChangeService } from '../src/modules/auth/email-change/email-change.service';
import { JwtAuthGuard } from '../src/modules/auth/guards/jwt-auth.guard';
import { OAuthController } from '../src/modules/auth/oauth/oauth.controller';
import { OAuthService } from '../src/modules/auth/oauth/oauth.service';
import { ProfilePhotoController } from '../src/modules/auth/profile-photo/profile-photo.controller';
import { ProfilePhotoService } from '../src/modules/auth/profile-photo/profile-photo.service';
import { TwoFactorAuthController } from '../src/modules/auth/two-factor-auth.controller';
import { TwoFactorAuthService } from '../src/modules/auth/two-factor-auth.service';

type ContractOperation = {
  operationId: string;
  requestBody?: { content: Record<string, unknown> };
  responses: Record<string, unknown>;
};

const contract = JSON.parse(
  readFileSync(join(process.cwd(), 'contracts/openapi.json'), 'utf8'),
) as { paths: Record<string, Record<string, ContractOperation>> };

const scoped = Object.entries(contract.paths).flatMap(([path, methods]) =>
  path.startsWith('/api/auth/')
    ? Object.entries(methods)
        .filter(([, operation]) => operation?.operationId)
        .map(([method, operation]) => ({ path, method, operation }))
    : [],
);

// This test is a generated-client/real-controller route trace. The dedicated
// PostgreSQL suites exercise service and persistence branches; the browser
// transport suite exercises cookie custody and Origin in real Chrome.
describe('scoped auth generated-client HTTP operation trace', () => {
  let app: INestApplication;
  let baseUrl: string;
  const serviceStub = new Proxy(
    {},
    {
      get: (_target, name) =>
        name === 'then' ? undefined : jest.fn().mockResolvedValue({}),
    },
  );

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [
        AuthController,
        BrowserSessionController,
        EmailChangeController,
        OAuthController,
        ProfilePhotoController,
        TwoFactorAuthController,
      ],
      providers: [
        { provide: AuthService, useValue: serviceStub },
        { provide: BrowserSessionTransportService, useValue: serviceStub },
        { provide: BrowserSessionCookieService, useValue: serviceStub },
        { provide: EmailChangeService, useValue: serviceStub },
        { provide: OAuthService, useValue: serviceStub },
        { provide: ProfilePhotoService, useValue: serviceStub },
        { provide: TwoFactorAuthService, useValue: serviceStub },
      ],
    })
      .overrideGuard(AuthAbuseGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate: () => {
          throw new UnauthorizedException();
        },
      })
      .overrideGuard(BrowserSessionGuard)
      .useValue({ canActivate: () => false })
      .compile();
    app = module.createNestApplication();
    app
      .getHttpAdapter()
      .getInstance()
      .use((req, _res, next) => {
        req.user = { id: 'owner', sessionId: 'current-session' };
        next();
      });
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
    baseUrl = await app.getUrl();
  }, 30_000);

  afterAll(async () => app?.close());

  it('keeps the complete scoped contract bound to executable generated methods and runtime routes', async () => {
    expect(scoped).toHaveLength(40);
    const seen: string[] = [];
    const transport: ApiTransport = async (operation) => {
      const url = new URL(operation.url);
      const expected = scoped.find(
        ({ path, method, operation: definition }) =>
          definition.operationId === operation.operationId &&
          path === url.pathname &&
          method.toUpperCase() === operation.method,
      );
      expect(expected).toBeDefined();
      const headers = new Headers(operation.headers);
      let body: BodyInit | undefined;
      if (operation.mediaType === 'multipart/form-data') {
        body = new FormData();
      } else if (operation.body !== undefined) {
        headers.set('Content-Type', 'application/json');
        body = JSON.stringify(operation.body);
      }
      const response = await fetch(operation.url, {
        method: operation.method,
        headers,
        body,
      });
      // 404 means a contract route has disappeared; 5xx means this trace
      // could not reach a stable controller/validation boundary.
      expect(response.status).not.toBe(404);
      expect(response.status).toBeLessThan(500);
      if (!(String(response.status) in expected!.operation.responses)) {
        throw new Error(
          `${operation.operationId} returned undocumented status ${response.status}`,
        );
      }
      seen.push(operation.operationId);
      return { status: response.status, data: await response.json() };
    };
    const client = createApiClient({ baseUrl, transport });
    const methods = client as unknown as Record<
      string,
      (request: Record<string, unknown>) => Promise<unknown>
    >;

    for (const { operation } of scoped) {
      expect(
        Object.keys(operation.responses).some((status) =>
          /^2\d\d$/.test(status),
        ),
      ).toBe(true);
      const method = methods[operation.operationId];
      expect(method).toBeInstanceOf(Function);
      const request: Record<string, unknown> = {};
      if (operation.requestBody) request.body = {};
      if (operation.operationId.startsWith('BrowserSessionController_')) {
        request.headerParameters = { 'X-OHealth-Client': 'browser' };
      }
      try {
        await method(request);
      } catch (error) {
        if (!(error instanceof ApiClientError)) throw error;
      }
    }
    expect(new Set(seen).size).toBe(scoped.length);
  }, 30_000);
});
