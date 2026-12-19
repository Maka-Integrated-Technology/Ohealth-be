import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GlobalExceptionFilter } from './common/exceptions/filters/global-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggerModule } from './common/logger.module';
import configuration from './config/config';
import { LoggingInterceptor } from './middleware/logging.interceptor';
import { AuthModule } from './modules/auth/auth.module';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard';
import { BookingModule } from './modules/booking/booking.module';
import { ChatModule } from './modules/chat/chat.module';
import { ConsultationModule } from './modules/consultation/consultation.module';
import { IdentityModule } from './modules/identity/identity.module';
import { LaboratoryModule } from './modules/laboratory/laboratory.module';
import { OrganizationModule } from './modules/organization/organization.module';
import { PlatformEventsModule } from './modules/platform-events/platform-events.module';
import { ProfessionalModule } from './modules/professional/professional.module';
import { PublicDiscoveryModule } from './modules/public-discovery/public-discovery.module';
import { SpecialityModule } from './modules/speciality/speciality.module';
import { isOpenApiContractGenerationEnabled } from './openapi/openapi-generation-context';

@Module({
  imports: [
    LoggerModule,
    ConfigModule.forRoot({
      isGlobal: true,
      ignoreEnvFile: isOpenApiContractGenerationEnabled(),
      load: [configuration],
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const ssl = config.get<boolean>('database.ssl');

        return {
          type: 'postgres',
          url: config.get<string>('database.url'),
          host: config.get<string>('DB_HOST'),
          port: config.get<number>('DB_PORT'),
          username: config.get<string>('DB_USER'),
          password: String(config.get<string>('DB_PASS') || 'postgres'),
          database: config.get<string>('DB_NAME'),
          ssl: ssl ? { rejectUnauthorized: false } : false,
          autoLoadEntities: true,
          migrationsRun: false,
          synchronize: false,
        };
      },
    }),
    AuthModule,
    SpecialityModule,
    ProfessionalModule,
    BookingModule,
    ChatModule,
    ConsultationModule,
    IdentityModule,
    LaboratoryModule,
    OrganizationModule,
    PlatformEventsModule,
    PublicDiscoveryModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    LoggingInterceptor,
    // Authentication is deny-by-default: every route requires a valid access
    // token unless it is explicitly marked with @Public(). Without this, a
    // route that simply forgets @UseGuards is silently unauthenticated.
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule {}
