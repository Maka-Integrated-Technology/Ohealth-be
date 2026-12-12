import { Controller, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { Request } from 'express';

import { Public } from '../../../common/decorators/public.decorator';

import { ConsultationWebhookService } from './consultation-webhook.service';

/**
 * Called by LiveKit, never by our clients, so it is not part of the client
 * API contract. Public to the JWT guard; authenticated only by LiveKit's
 * signature over the raw body (see `rawBodyMiddleware`).
 */
@ApiExcludeController()
@Public()
@Controller('webhooks/livekit')
export class LiveKitWebhookController {
  constructor(private readonly webhooks: ConsultationWebhookService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async receive(@Req() req: Request): Promise<void> {
    const header = req.headers.authorization ?? req.headers.authorize;
    await this.webhooks.handle(
      req.body,
      Array.isArray(header) ? header[0] : header,
    );
  }
}
