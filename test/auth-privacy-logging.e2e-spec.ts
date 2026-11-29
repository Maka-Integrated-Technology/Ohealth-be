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

  it('keeps each secret-bearing input out of logs and development errors', async () => {
    const sentinels = {
      authorization: 'sentinel-authorization-163',
      cookie: 'sentinel-cookie-163',
      query: 'sentinel-query-163',
      oauth: 'sentinel-oauth-163',
      refresh: 'sentinel-refresh-163',
      challenge: 'sentinel-challenge-163',
      provider: 'sentinel-provider-163',
      callerRequestId: 'sentinel-caller-request-id-163',
    };

    const response = await request(app.getHttpServer())
      .post(`/auth/privacy-probe?proof=${sentinels.query}`)
      .set('Authorization', `Bearer ${sentinels.authorization}`)
      .set('Cookie', `refresh=${sentinels.cookie}`)
      .set('X-Request-ID', sentinels.callerRequestId)
      .send({
        oauth_code: sentinels.oauth,
        refresh_token: sentinels.refresh,
        challenge_code: sentinels.challenge,
        provider_error: sentinels.provider,
      })
      .expect(500);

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
    for (const sentinel of Object.values(sentinels)) {
      expect(safeOutput).not.toContain(sentinel);
    }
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
