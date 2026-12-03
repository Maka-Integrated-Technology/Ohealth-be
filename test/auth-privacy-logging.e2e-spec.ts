import { Controller, INestApplication, Post, Req } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';

import { GlobalExceptionFilter } from '../src/common/exceptions/filters/global-exception.filter';
import { requestCorrelationMiddleware } from '../src/common/utils/request-correlation';
import { LoggingInterceptor } from '../src/middleware/logging.interceptor';

@Controller('auth')
class PrivacyProbeController {
  @Post('privacy-probe')
  fail(@Req() req: { body: { provider_error: string } }): never {
    throw new Error(req.body.provider_error);
  }
}

describe('auth request privacy and correlation over HTTP', () => {
  let app: INestApplication;
  const logger = {
    log: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [PrivacyProbeController],
    }).compile();
    app = module.createNestApplication();
    app.use(requestCorrelationMiddleware);
    app.useGlobalInterceptors(new LoggingInterceptor(logger));
    app.useGlobalFilters(new GlobalExceptionFilter(logger));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it.each([
    {
      source: 'Authorization',
      sentinel: 'sentinel-authorization-163',
      header: 'Authorization',
    },
    { source: 'Cookie', sentinel: 'sentinel-cookie-163', header: 'Cookie' },
    { source: 'query', sentinel: 'sentinel-query-163', query: true },
    {
      source: 'OAuth body',
      sentinel: 'sentinel-oauth-163',
      bodyKey: 'oauth_code',
    },
    {
      source: 'refresh body',
      sentinel: 'sentinel-refresh-163',
      bodyKey: 'refresh_token',
    },
    {
      source: 'challenge body',
      sentinel: 'sentinel-challenge-163',
      bodyKey: 'challenge_code',
    },
    {
      source: 'provider error',
      sentinel: 'sentinel-provider-163',
      bodyKey: 'provider_error',
    },
    {
      source: 'caller request ID',
      sentinel: 'sentinel-caller-request-id-163',
      header: 'X-Request-ID',
    },
  ])('keeps $source out of logs and development errors', async (testCase) => {
    logger.log.mockClear();
    logger.warn.mockClear();
    logger.error.mockClear();
    let call = request(app.getHttpServer()).post('/auth/privacy-probe');
    if (testCase.header) {
      call = call.set(
        testCase.header,
        testCase.header === 'Authorization'
          ? `Bearer ${testCase.sentinel}`
          : testCase.header === 'Cookie'
            ? `refresh=${testCase.sentinel}`
            : testCase.sentinel,
      );
    }
    if (testCase.query) call = call.query({ proof: testCase.sentinel });
    const body: Record<string, string> = {
      provider_error: 'synthetic-provider-baseline',
    };
    if (testCase.bodyKey) body[testCase.bodyKey] = testCase.sentinel;
    const response = await call.send(body).expect(500);

    const requestId = response.body.request_id as string;
    expect(requestId).toMatch(/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i);
    expect(requestId).toBe(response.headers['x-request-id']);
    const safeOutput = JSON.stringify({
      response: response.body,
      logs: [
        logger.log.mock.calls,
        logger.warn.mock.calls,
        logger.error.mock.calls,
      ],
    });
    expect(safeOutput).not.toContain(testCase.sentinel);
    expect(safeOutput).not.toContain('synthetic-provider-baseline');
    expect(logger.log.mock.calls.length).toBeGreaterThan(0);
    expect(logger.error.mock.calls.length).toBeGreaterThanOrEqual(2);
    for (const call of [...logger.log.mock.calls, ...logger.error.mock.calls]) {
      expect(JSON.stringify(call)).toContain(requestId);
    }
  });

  it('assigns distinct server IDs to concurrent failures on the same route', async () => {
    logger.log.mockClear();
    logger.error.mockClear();
    const [first, second] = await Promise.all([
      request(app.getHttpServer())
        .post('/auth/privacy-probe')
        .send({ provider_error: 'synthetic-first' })
        .expect(500),
      request(app.getHttpServer())
        .post('/auth/privacy-probe')
        .send({ provider_error: 'synthetic-second' })
        .expect(500),
    ]);
    expect(first.body.request_id).not.toBe(second.body.request_id);
    const logs = JSON.stringify([
      logger.log.mock.calls,
      logger.error.mock.calls,
    ]);
    expect(logs).toContain(first.body.request_id);
    expect(logs).toContain(second.body.request_id);
    expect(logs).not.toContain('synthetic-first');
    expect(logs).not.toContain('synthetic-second');
  });
});
