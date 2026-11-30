import { randomUUID } from 'node:crypto';
import { env } from 'node:process';

import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import * as request from 'supertest';
import { DataSource, Logger } from 'typeorm';

import { GlobalExceptionFilter } from '../../common/exceptions/filters/global-exception.filter';
import { TransformInterceptor } from '../../common/interceptors/transform.interceptor';
import { AuthChallengeValidationPipe } from '../../modules/auth/challenges/auth-challenge-validation.pipe';
import { AuthRateLimitService } from '../../modules/auth/challenges/auth-rate-limit.service';
import { ProfessionalAvailability } from '../../modules/professional/entities/professional-availability.entity';
import { ProfessionalReview } from '../../modules/professional/entities/professional-review.entity';
import {
  Professional,
  ProfessionalVerificationStatus,
} from '../../modules/professional/entities/professional.entity';
import { PublicProfessionalController } from '../../modules/professional/public-professional.controller';
import { PublicProfessionalService } from '../../modules/professional/public-professional.service';
import { PublicDiscoveryRateGuard } from '../../modules/public-discovery/public-discovery-rate.guard';
import { PublicDiscoveryVisibilityPolicy } from '../../modules/public-discovery/public-discovery-visibility.policy';
import { PublicDiscoveryClock } from '../../modules/public-discovery/public-discovery.clock';
import { Speciality } from '../../modules/speciality/entities/speciality.entity';
import { PublicSpecialityController } from '../../modules/speciality/public-speciality.controller';
import { SpecialityService } from '../../modules/speciality/speciality.service';
import { User } from '../../modules/user/entities/user.entity';
import { AccountStatus } from '../../modules/user/enums/account-status.enum';

const integration = env.PG_INTEGRATION_URL ? describe : describe.skip;
const FIELDS = [
  'consultation_fee',
  'consultation_type',
  'id',
  'image',
  'is_available',
  'name',
  'rating',
  'speciality',
  'total_reviews',
  'years_of_experience',
];
const PRIVATE = [
  'private.example.test',
  'stored-password-hash',
  '+2348000000000',
  'LIC-PRIVATE',
  'patient_id',
  'booking_id',
  'license_number',
  'verification_status',
  'account_status',
  'user_id',
];

integration('public discovery journey on real PostgreSQL (#146)', () => {
  const name = 'discovery_journey_' + randomUUID().replaceAll('-', '');
  const statements: Array<{ sql: string; parameters: unknown[] }> = [];
  const reads = () => statements.filter(({ sql }) => sql.startsWith('SELECT'));
  const expectRequestWork = (serviceReads: number) => {
    expect(reads()).toHaveLength(serviceReads);
    expect(
      statements.filter(({ sql }) => sql.startsWith('WITH expired AS')),
    ).toHaveLength(1);
    expect(
      statements.filter(({ sql }) =>
        sql.includes('INSERT INTO auth_rate_limit_buckets'),
      ),
    ).toHaveLength(1);
    expect(
      statements.filter(({ sql }) => sql === 'START TRANSACTION'),
    ).toHaveLength(1);
    expect(statements.filter(({ sql }) => sql === 'COMMIT')).toHaveLength(1);
    expect(statements).toHaveLength(serviceReads + 4);
  };
  const recorder: Logger = {
    logQuery: (sql, parameters) =>
      statements.push({ sql, parameters: parameters ?? [] }),
    logQueryError: () => undefined,
    logQuerySlow: () => undefined,
    logSchemaBuild: () => undefined,
    logMigration: () => undefined,
    log: () => undefined,
  };
  let admin: DataSource;
  let database: DataSource;
  let app: INestApplication;
  let specialityId: string;
  let visibleId: string;
  const hiddenIds: string[] = [];

  beforeAll(async () => {
    admin = new DataSource({ type: 'postgres', url: env.PG_INTEGRATION_URL });
    await admin.initialize();
    await admin.query(`CREATE DATABASE "${name}"`);
    const url = new URL(env.PG_INTEGRATION_URL as string);
    url.pathname = '/' + name;
    database = new DataSource({
      type: 'postgres',
      url: url.toString(),
      entities: [__dirname + '/../../modules/**/*.entity.ts'],
      migrations: [__dirname + '/../migrations/*.ts'],
      synchronize: false,
      logging: ['query'],
      logger: recorder,
    });
    await database.initialize();
    await database.runMigrations();
    const specialities = database.getRepository(Speciality);
    const users = database.getRepository(User);
    const professionals = database.getRepository(Professional);
    specialityId = (
      await specialities.save(
        specialities.create({ name: 'Journey Cardiology', is_active: true }),
      )
    ).id;
    const retiredId = (
      await specialities.save(
        specialities.create({ name: 'Journey Retired', is_active: false }),
      )
    ).id;

    const seed = async (
      key: string,
      status: AccountStatus,
      verified: boolean,
      review: ProfessionalVerificationStatus,
      active = true,
      speciality = specialityId,
    ) => {
      const user = await users.save(
        users.create({
          email: `${key}@private.example.test`,
          password: 'stored-password-hash',
          first_name: key,
          last_name: 'Professional',
          phone: '+2348000000000',
          account_status: status,
          email_verified_at: verified ? new Date('2026-01-01') : null,
          is_active: status === AccountStatus.ACTIVE,
          is_verified: verified,
        }),
      );
      const professional = await professionals.save(
        professionals.create({
          user_id: user.id,
          speciality_id: speciality,
          consultation_fee: 5000,
          license_number: 'LIC-PRIVATE',
          verification_status: review,
          is_active: active,
        }),
      );
      return professional.id;
    };
    visibleId = await seed(
      'Visible',
      AccountStatus.ACTIVE,
      true,
      ProfessionalVerificationStatus.VERIFIED,
    );
    hiddenIds.push(
      await seed(
        'Pending',
        AccountStatus.ACTIVE,
        true,
        ProfessionalVerificationStatus.PENDING,
      ),
      await seed(
        'Rejected',
        AccountStatus.ACTIVE,
        true,
        ProfessionalVerificationStatus.REJECTED,
      ),
      await seed(
        'Suspended',
        AccountStatus.SUSPENDED,
        true,
        ProfessionalVerificationStatus.VERIFIED,
      ),
      await seed(
        'Deactivated',
        AccountStatus.DEACTIVATED,
        true,
        ProfessionalVerificationStatus.VERIFIED,
      ),
      await seed(
        'Unverified',
        AccountStatus.PENDING_VERIFICATION,
        false,
        ProfessionalVerificationStatus.VERIFIED,
      ),
      await seed(
        'Inactive',
        AccountStatus.ACTIVE,
        true,
        ProfessionalVerificationStatus.VERIFIED,
        false,
      ),
      await seed(
        'Retired',
        AccountStatus.ACTIVE,
        true,
        ProfessionalVerificationStatus.VERIFIED,
        true,
        retiredId,
      ),
    );

    await database.query(`
      INSERT INTO users (email, password, first_name, last_name, account_status,
        email_verified_at, is_active, is_verified)
      SELECT 'load-' || n || '@example.test', 'synthetic-hash', 'Load',
        'Person' || n, 'active', '2026-01-01', true, true
      FROM generate_series(1, 20000) AS n`);
    await database.query(
      `
      INSERT INTO professionals (user_id, speciality_id, consultation_fee,
        verification_status, is_active, rating)
      SELECT id, $1, 1000 + (row_number() OVER (ORDER BY id) % 100),
        'verified', true, 4.0
      FROM users WHERE email LIKE 'load-%@example.test'`,
      [specialityId],
    );
    await database.query(
      `
      INSERT INTO professional_availabilities (professional_id, date, start_time, end_time)
      SELECT $1, CURRENT_DATE + 7, time '09:00', time '09:30'`,
      [visibleId],
    );
    await database.query('ANALYZE users');
    await database.query('ANALYZE professionals');

    const module = await Test.createTestingModule({
      controllers: [PublicSpecialityController, PublicProfessionalController],
      providers: [
        SpecialityService,
        PublicProfessionalService,
        PublicDiscoveryVisibilityPolicy,
        PublicDiscoveryClock,
        AuthRateLimitService,
        {
          provide: ConfigService,
          useValue: {
            get: (key: string) =>
              key === 'AUTH_CHALLENGE_PEPPER' ? 'x'.repeat(32) : '',
          },
        },
        { provide: DataSource, useValue: database },
        { provide: APP_GUARD, useClass: PublicDiscoveryRateGuard },
        { provide: getRepositoryToken(Speciality), useValue: specialities },
        { provide: getRepositoryToken(Professional), useValue: professionals },
        {
          provide: getRepositoryToken(ProfessionalReview),
          useValue: database.getRepository(ProfessionalReview),
        },
        {
          provide: getRepositoryToken(ProfessionalAvailability),
          useValue: database.getRepository(ProfessionalAvailability),
        },
        {
          provide: WINSTON_MODULE_NEST_PROVIDER,
          useValue: { log: jest.fn(), error: jest.fn(), warn: jest.fn() },
        },
        { provide: APP_INTERCEPTOR, useClass: TransformInterceptor },
        { provide: APP_FILTER, useClass: GlobalExceptionFilter },
      ],
    }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new AuthChallengeValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
    statements.length = 0;
  }, 120_000);

  afterAll(async () => {
    await app?.close();
    await database?.destroy();
    if (admin?.isInitialized) {
      await admin.query(`DROP DATABASE IF EXISTS "${name}"`);
      await admin.destroy();
    }
  });

  const server = () => request(app.getHttpServer());
  const day = () =>
    new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);
  const publicBody = (value: unknown) => {
    const serialized = JSON.stringify(value);
    PRIVATE.forEach((field) => expect(serialized).not.toContain(field));
  };

  it('completes catalogue, directory, detail, availability without credentials', async () => {
    statements.length = 0;
    const catalogue = await server()
      .get('/api/public/specialities')
      .expect(200);
    // TypeORM skips the count statement when the first page is incomplete.
    expectRequestWork(1);
    expect(catalogue.headers['cache-control']).toBe('no-store');
    expect(catalogue.body.data.items).toContainEqual(
      expect.objectContaining({ id: specialityId }),
    );
    expect(Object.keys(catalogue.body.data.items[0]).sort()).toEqual([
      'description',
      'icon',
      'id',
      'name',
    ]);
    publicBody(catalogue.body);

    statements.length = 0;
    const directory = await server()
      .get('/api/public/professionals')
      .query({
        speciality_id: specialityId,
        limit: 50,
        sort: 'name',
        order: 'asc',
      })
      .expect(200);
    expectRequestWork(2);
    expect(directory.headers['cache-control']).toBe('no-store');
    expect(directory.body.data.meta.total).toBe(20001);
    expect(directory.body.data.items).toHaveLength(50);
    directory.body.data.items.forEach((item: Record<string, unknown>) => {
      expect(Object.keys(item).sort()).toEqual(FIELDS);
      expect(Object.keys(item.speciality as object).sort()).toEqual([
        'id',
        'name',
      ]);
    });
    publicBody(directory.body);
    for (const id of hiddenIds)
      expect(JSON.stringify(directory.body)).not.toContain(id);

    statements.length = 0;
    const detail = await server()
      .get(`/api/public/professionals/${visibleId}`)
      .expect(200);
    expectRequestWork(2);
    expect(detail.headers['cache-control']).toBe('no-store');
    expect(Object.keys(detail.body.data).sort()).toEqual(
      [...FIELDS, 'about'].sort(),
    );
    publicBody(detail.body);

    statements.length = 0;
    const availability = await server()
      .get(`/api/public/professionals/${visibleId}/availability`)
      .query({ from: day(), to: day() })
      .expect(200);
    expectRequestWork(2);
    expect(availability.headers['cache-control']).toBe('no-store');
    expect(availability.body.data.days[0].slots).toHaveLength(1);
    expect(Object.keys(availability.body.data.days[0].slots[0]).sort()).toEqual(
      [
        'id',
        'start_time',
        'end_time',
        'time_zone',
        'starts_at',
        'ends_at',
      ].sort(),
    );
    publicBody(availability.body);
  });

  it('does not distinguish hidden states from a missing professional', async () => {
    const missing = randomUUID();
    const paths = [missing, ...hiddenIds];
    for (const suffix of ['', `/availability?from=${day()}&to=${day()}`]) {
      const baseline = await server()
        .get(`/api/public/professionals/${missing}${suffix}`)
        .expect(404);
      for (const id of paths) {
        statements.length = 0;
        const result = await server()
          .get(`/api/public/professionals/${id}${suffix}`)
          .expect(404);
        expectRequestWork(1);
        expect(result.body.message).toBe(baseline.body.message);
        expect(result.body.error_code).toBe(baseline.body.error_code);
        expect(result.headers['cache-control']).toBe('no-store');
        publicBody(result.body);
      }
    }
    for (const id of hiddenIds) {
      const result = await server()
        .get('/api/public/professionals')
        .query({ q: id })
        .expect(200);
      expect(result.body.data.items).toHaveLength(0);
    }
  });

  it('records real plans for all four bounded query paths', async () => {
    const paths: Array<[string, string, Record<string, string | number>]> = [
      ['catalogue', '/api/public/specialities', { q: 'Journey' }],
      ['directory', '/api/public/professionals', { q: 'Load', limit: 50 }],
      ['detail', `/api/public/professionals/${visibleId}`, {}],
      [
        'availability',
        `/api/public/professionals/${visibleId}/availability`,
        { from: day(), to: day() },
      ],
    ];
    for (const [label, path, query] of paths) {
      statements.length = 0;
      await server().get(path).query(query).expect(200);
      const totalStatements = statements.length;
      const serviceReads = reads();
      expect(serviceReads.length).toBeGreaterThanOrEqual(1);
      expect(serviceReads.length).toBeLessThanOrEqual(2);
      expectRequestWork(serviceReads.length);
      if (label === 'directory') {
        if (
          serviceReads[0].sql.includes('Load') ||
          !serviceReads[0].parameters.includes('%Load%') ||
          !/LIMIT 50|LIMIT \$\d+/i.test(serviceReads[0].sql)
        ) {
          throw new Error('Directory query is not parameterized and bounded.');
        }
      }
      const plans = [];
      for (const { sql, parameters } of serviceReads) {
        const [row]: Array<Record<string, Array<Record<string, unknown>>>> =
          await database.query(
            `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) ${sql}`,
            parameters,
          );
        const plan = row['QUERY PLAN'][0];
        expect(plan).toHaveProperty('Plan');
        expect(JSON.stringify(plan)).not.toContain('private.example.test');
        const root = plan.Plan as Record<string, unknown>;
        const scans: string[] = [];
        const visit = (node: Record<string, unknown>) => {
          if (typeof node['Relation Name'] === 'string') {
            scans.push(
              `${node['Relation Name']}:${node['Node Type']}:${node['Index Name'] ?? ''}`,
            );
          }
          for (const child of (node.Plans ?? []) as Array<
            Record<string, unknown>
          >) {
            visit(child);
          }
        };
        visit(root);
        plans.push({
          node: root['Node Type'],
          rows: root['Actual Rows'],
          execution_ms: plan['Execution Time'],
          shared_hit_blocks: root['Shared Hit Blocks'],
          shared_read_blocks: root['Shared Read Blocks'],
          scans,
        });
      }
      // Only safe plan metrics and query counts are logged; no SQL, parameters,
      // search text, account data, or identifiers enter CI output.
      // eslint-disable-next-line no-console
      console.info(
        `public-discovery-plan ${label} ` +
          JSON.stringify({ total_statements: totalStatements, plans }),
      );
    }
  });

  it('bounds pseudonymous bucket retention in request and worker batches', async () => {
    await database.query('TRUNCATE auth_rate_limit_buckets');
    await database.query(
      `INSERT INTO auth_rate_limit_buckets (key_hash, hits, window_ends_at)
       SELECT lpad(to_hex(n), 64, '0'), 1, now() - interval '1 minute'
       FROM generate_series(1, 750) n`,
    );

    statements.length = 0;
    await server().get('/api/public/specialities').expect(200);
    expectRequestWork(1);
    const afterRequest: Array<{ expired: number; total: number }> =
      await database.query(
        `SELECT count(*) FILTER (WHERE window_ends_at <= now())::int AS expired,
                count(*)::int AS total
         FROM auth_rate_limit_buckets`,
      );
    expect(afterRequest).toEqual([{ expired: 250, total: 251 }]);

    const rates = app.get(AuthRateLimitService);
    await expect(rates.pruneExpired()).resolves.toBe(250);
    const afterWorker: Array<{ expired: number; total: number }> =
      await database.query(
        `SELECT count(*) FILTER (WHERE window_ends_at <= now())::int AS expired,
                count(*)::int AS total
         FROM auth_rate_limit_buckets`,
      );
    expect(afterWorker).toEqual([{ expired: 0, total: 1 }]);
  });

  it('atomically enforces one budget under concurrency and counts all work', async () => {
    await database.query('TRUNCATE auth_rate_limit_buckets');
    statements.length = 0;
    const replies = await Promise.all(
      Array.from({ length: 100 }, () =>
        server().get(`/api/public/professionals/${randomUUID()}`),
      ),
    );
    expect(replies.filter(({ status }) => status === 404)).toHaveLength(60);
    const limited = replies.filter(({ status }) => status === 429);
    expect(limited).toHaveLength(40);
    limited.forEach((reply) => {
      expect(reply.headers['ratelimit-limit']).toBe('60');
      expect(reply.headers['ratelimit-remaining']).toBe('0');
      expect(Number(reply.headers['retry-after'])).toBeGreaterThan(0);
      expect(reply.headers['cache-control']).toBe('no-store');
      expect(reply.body.message).toBe(
        'Too many requests. Please try again later.',
      );
      publicBody(reply.body);
    });

    expect(
      statements.filter(({ sql }) => sql.startsWith('WITH expired AS')),
    ).toHaveLength(100);
    expect(
      statements.filter(({ sql }) =>
        sql.includes('INSERT INTO auth_rate_limit_buckets'),
      ),
    ).toHaveLength(100);
    expect(reads()).toHaveLength(60);
    expect(
      statements.filter(({ sql }) => sql === 'START TRANSACTION'),
    ).toHaveLength(100);
    expect(statements.filter(({ sql }) => sql === 'COMMIT')).toHaveLength(100);
    expect(statements).toHaveLength(460);
    const buckets: Array<{ hits: number }> = await database.query(
      'SELECT hits FROM auth_rate_limit_buckets',
    );
    expect(buckets).toEqual([{ hits: 100 }]);
  }, 30_000);
});
