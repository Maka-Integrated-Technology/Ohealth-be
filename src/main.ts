import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';

import { AppModule } from './app.module';
import { requestCorrelationMiddleware } from './common/utils/request-correlation';
import { LoggingInterceptor } from './middleware/logging.interceptor';
import { BrowserSessionConfig } from './modules/auth/browser/browser-session.config';
import { AuthChallengeDeliveryService } from './modules/auth/challenges/auth-challenge-delivery.service';
import { AuthChallengeValidationPipe } from './modules/auth/challenges/auth-challenge-validation.pipe';
import { AuthChallengeService } from './modules/auth/challenges/auth-challenge.service';
import { RegistrationService } from './modules/auth/registration/registration.service';
import {
  createOpenApiDocument,
  mountOpenApiDocumentation,
} from './openapi/openapi-document.factory';
import { OPENAPI_API_PREFIX } from './openapi/openapi.constants';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  app.use(requestCorrelationMiddleware);

  // Fail the application startup, not the first user request, when auth
  // security secrets are absent. The delivery key becomes mandatory when
  // the new challenge-producing public flows are enabled.
  app.get(AuthChallengeService).assertConfigured();
  app.get(AuthChallengeDeliveryService).assertConfigured();
  // This branch replaces live verification/recovery endpoints unconditionally.
  // Reject a disabled flag rather than silently skipping readiness checks.
  if (configService.get<string>('AUTH_CHALLENGE_FLOWS_ENABLED') !== 'true') {
    throw new Error(
      'AUTH_CHALLENGE_FLOWS_ENABLED=true is required for live authentication routes.',
    );
  }
  // Live auth flows check worker health per request; a worker outage must not
  // prevent the rest of the API from starting.
  app.get(RegistrationService).assertConfigured();

  const browserSessions = app.get(BrowserSessionConfig);
  browserSessions.assertStartupConfigured();
  const corsOrigins = configService.get<string[]>('cors.origins', []);
  app.enableCors({
    origin: corsOrigins.length > 0 ? corsOrigins : false,
    credentials: true,
  });

  const apiPrefix = configService.get<string>('API_PREFIX', OPENAPI_API_PREFIX);

  app.setGlobalPrefix(apiPrefix, {
    exclude: ['docs', 'health'],
  });

  // Validation
  app.useGlobalPipes(
    new AuthChallengeValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const openApiDocument = createOpenApiDocument(app);
  mountOpenApiDocumentation(app, openApiDocument);

  // Use Winston logger globally
  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));

  // Inject your LoggingInterceptor
  const loggingInterceptor = app.get(LoggingInterceptor);
  app.useGlobalInterceptors(loggingInterceptor);

  const port = configService.get<string>('port');
  const env = configService.get<string>('env');
  const appName = configService.get<string>('app.name');

  // Get the Winston logger to use after startup
  const logger = app.get(WINSTON_MODULE_NEST_PROVIDER);

  await app.listen(port);

  logger.log(
    `
      ------------
      Internal Application Started!
      Environment: ${env}
      API: http://localhost:${port}/
      API Docs: http://localhost:${port}/docs
      ------------
  `,
    ` ${appName} | ${env}`,
  );
}

bootstrap();
