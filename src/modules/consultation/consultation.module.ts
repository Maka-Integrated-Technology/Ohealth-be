import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../auth/auth.module';
import { Booking } from '../booking/entities/booking.entity';
import { ProfessionalAvailability } from '../professional/entities/professional-availability.entity';
import { Professional } from '../professional/entities/professional.entity';

import {
  PatientConsultationController,
  ProfessionalConsultationController,
} from './consultation.controller';
import { ConsultationService } from './consultation.service';
import { ConsultationEvent } from './entities/consultation-event.entity';
import { ConsultationParticipant } from './entities/consultation-participant.entity';
import { ConsultationSession } from './entities/consultation-session.entity';
import { createVideoProvider } from './providers/video-provider.factory';
import { VideoProvider } from './providers/video-provider.port';
import { ConsultationWebhookService } from './webhooks/consultation-webhook.service';
import { LiveKitWebhookController } from './webhooks/livekit-webhook.controller';
import { rawBodyMiddleware } from './webhooks/raw-body.middleware';

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([
      Booking,
      Professional,
      ProfessionalAvailability,
      ConsultationSession,
      ConsultationParticipant,
      ConsultationEvent,
    ]),
  ],
  controllers: [
    PatientConsultationController,
    ProfessionalConsultationController,
    LiveKitWebhookController,
  ],
  providers: [
    ConsultationService,
    ConsultationWebhookService,
    {
      provide: VideoProvider,
      inject: [ConfigService],
      useFactory: createVideoProvider,
    },
  ],
  exports: [ConsultationService],
})
export class ConsultationModule implements NestModule {
  /** Raw-body capture for the signed webhook only; other routes are untouched. */
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(rawBodyMiddleware).forRoutes(LiveKitWebhookController);
  }
}
