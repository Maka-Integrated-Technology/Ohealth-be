import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';

import { AuthRateLimitService } from '../auth/challenges/auth-rate-limit.service';

import { PublicDiscoveryRateGuard } from './public-discovery-rate.guard';
import { PublicDiscoveryVisibilityPolicy } from './public-discovery-visibility.policy';
import { PublicDiscoveryClock } from './public-discovery.clock';
import { PublicDiscoveryController } from './public-discovery.controller';
import { PublicDiscoveryService } from './public-discovery.service';
import { PublicResourceIdPipe } from './public-resource-id.pipe';

/**
 * Transport boundary for unauthenticated discovery. It owns the public
 * controllers, visibility policy, and response contract, and reads the
 * existing speciality and professional entities; it defines no tables.
 */
@Module({
  controllers: [PublicDiscoveryController],
  providers: [
    PublicDiscoveryClock,
    PublicDiscoveryService,
    PublicDiscoveryVisibilityPolicy,
    PublicResourceIdPipe,
    AuthRateLimitService,
    { provide: APP_GUARD, useClass: PublicDiscoveryRateGuard },
  ],
  exports: [
    PublicDiscoveryClock,
    PublicDiscoveryVisibilityPolicy,
    PublicResourceIdPipe,
  ],
})
export class PublicDiscoveryModule {}
