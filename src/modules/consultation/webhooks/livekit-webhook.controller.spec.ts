import {
  Body,
  Controller,
  INestApplication,
  MiddlewareConsumer,
  Module,
  NestModule,
  Post,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';

import { IS_PUBLIC_KEY } from '../../../common/decorators/public.decorator';
import { ConsultationModule } from '../consultation.module';

import { ConsultationWebhookService } from './consultation-webhook.service';
import { LiveKitWebhookController } from './livekit-webhook.controller';
import { WEBHOOK_MAX_BODY_BYTES } from './raw-body.middleware';

@Controller('echo')
class EchoController {
  @Post()
  echo(@Body() body: unknown) {
    return { body, isBuffer: Buffer.isBuffer(body) };
  }
}

const handle = jest.fn();

// Reuses ConsultationModule's own middleware wiring without its database.
@Module({
  controllers: [LiveKitWebhookController, EchoController],
  providers: [{ provide: ConsultationWebhookService, useValue: { handle } }],
})
class HarnessModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    ConsultationModule.prototype.configure.call(this, consumer);
  }
}

describe('LiveKit webhook route', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [HarnessModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  afterAll(() => app.close());
  beforeEach(() => handle.mockReset().mockResolvedValue(undefined));

  it('is public to the JWT guard (signature is the only authentication)', () => {
    expect(Reflect.getMetadata(IS_PUBLIC_KEY, LiveKitWebhookController)).toBe(
      true,
    );
  });

  it('hands the exact raw bytes and the Authorization header to the service', async () => {
    const body = '{"event":"room_started",  "id":"EV_1"}';

    await request(app.getHttpServer())
      .post('/api/v1/webhooks/livekit')
      .set('Content-Type', 'application/webhook+json')
      .set('Authorization', 'signed-jwt')
      .send(body)
      .expect(200);

    const [raw, auth] = handle.mock.calls[0];
    expect(Buffer.isBuffer(raw)).toBe(true);
    expect((raw as Buffer).toString('utf8')).toBe(body);
    expect(auth).toBe('signed-jwt');
  });

  it('refuses an oversized body before the service sees it', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/webhooks/livekit')
      .set('Content-Type', 'application/webhook+json')
      .send('x'.repeat(WEBHOOK_MAX_BODY_BYTES + 1))
      .expect(413);

    expect(handle).not.toHaveBeenCalled();
  });

  it('leaves JSON parsing of every other route unchanged', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/echo')
      .send({ hello: 'world' })
      .expect(201);

    expect(response.body).toEqual({
      body: { hello: 'world' },
      isBuffer: false,
    });
  });
});
