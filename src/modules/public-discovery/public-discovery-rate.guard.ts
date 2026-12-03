import { BlockList, isIP } from 'node:net';

import {
  CanActivate,
  ExecutionContext,
  HttpException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { AuthRateLimitService } from '../auth/challenges/auth-rate-limit.service';

const WINDOW_SECONDS = 60;
const MAX_REQUESTS = 60;

interface IPublicRequest {
  method?: string;
  path?: string;
  socket?: { remoteAddress?: string };
  headers?: Record<string, string | string[] | undefined>;
}

interface IPublicResponse {
  setHeader(name: string, value: string): void;
}

/** Shared, atomic IP budget for every public discovery read, including 404s. */
@Injectable()
export class PublicDiscoveryRateGuard implements CanActivate {
  private readonly trusted = new BlockList();

  constructor(
    private readonly rates: AuthRateLimitService,
    private readonly config: ConfigService,
  ) {
    const cidrs = this.config.get<string>('AUTH_TRUSTED_PROXY_CIDRS') ?? '';
    for (const cidr of cidrs.split(',').map((value) => value.trim())) {
      if (!cidr) continue;
      const [address, prefixText] = cidr.split('/');
      const family = isIP(address);
      const maximum = family === 4 ? 32 : 128;
      const prefix = prefixText === undefined ? maximum : Number(prefixText);
      if (
        !family ||
        !Number.isInteger(prefix) ||
        prefix < 0 ||
        prefix > maximum ||
        cidr.split('/').length > 2
      ) {
        throw new Error('Invalid AUTH_TRUSTED_PROXY_CIDRS entry.');
      }
      this.trusted.addSubnet(address, prefix, family === 4 ? 'ipv4' : 'ipv6');
    }
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<IPublicRequest>();
    const path = request.path ?? '';
    const publicPath = path.slice(path.indexOf('/public/'));
    if (
      request.method !== 'GET' ||
      !/^\/public\/(?:discovery|specialities|professionals)(?:\/|$)/.test(
        publicPath,
      )
    ) {
      return true;
    }

    const ip = this.clientAddress(request);
    // The scope and identity are independent of resource IDs, query values,
    // account state, and credentials. Every public discovery read costs one hit.
    const result = await this.rates.consumeWithCleanup(
      'public-discovery:ip',
      ip,
      MAX_REQUESTS,
      WINDOW_SECONDS,
    );
    const response = context.switchToHttp().getResponse<IPublicResponse>();
    if (publicPath !== '/public/discovery/contract') {
      response.setHeader('Cache-Control', 'no-store');
    }
    response.setHeader('RateLimit-Limit', String(MAX_REQUESTS));
    response.setHeader(
      'RateLimit-Remaining',
      String(Math.max(0, MAX_REQUESTS - result.hits)),
    );
    if (!result.allowed) {
      response.setHeader('Retry-After', String(result.retryAfterSeconds));
      throw new HttpException(
        {
          message: 'Too many requests. Please try again later.',
          error: 'Too Many Requests',
          retry_after_seconds: result.retryAfterSeconds,
        },
        429,
      );
    }
    return true;
  }

  private clientAddress(request: IPublicRequest): string {
    const peer = request.socket?.remoteAddress ?? '';
    if (!isIP(peer))
      throw new Error('Could not identify a valid socket peer IP.');
    if (!this.isTrusted(peer)) return peer;

    const forwarded = request.headers?.['x-forwarded-for'];
    if (typeof forwarded !== 'string' || forwarded.length > 1024) return peer;
    const hops = forwarded.split(',').map((entry) => entry.trim());
    if (hops.length > 16 || hops.some((entry) => !isIP(entry))) return peer;
    for (let i = hops.length - 1; i >= 0; i--) {
      if (!this.isTrusted(hops[i])) return hops[i];
    }
    return hops[0] || peer;
  }

  private isTrusted(ip: string): boolean {
    const family = isIP(ip);
    return !!family && this.trusted.check(ip, family === 4 ? 'ipv4' : 'ipv6');
  }
}
