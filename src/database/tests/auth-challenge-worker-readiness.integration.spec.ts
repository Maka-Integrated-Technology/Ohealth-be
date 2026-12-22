import { randomBytes, randomUUID } from 'node:crypto';
import { env } from 'node:process';

import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';

import { AuthChallengeDeliveryService } from '../../modules/auth/challenges/auth-challenge-delivery.service';
import { AuthChallengePurpose } from '../../modules/auth/challenges/auth-challenge.entity';
import { AuthChallengeService } from '../../modules/auth/challenges/auth-challenge.service';
import { EmailDestinationService } from '../../modules/auth/email-change/email-destination';
import { AuthSecurityAuditService } from '../../modules/auth/security-audit/auth-security-audit.service';
import { EmailService } from '../../modules/email/email.service';
import { User } from '../../modules/user/entities/user.entity';
import { AuthChallengeFoundation1793000000000 } from '../migrations/1793000000000-AuthChallengeFoundation';
import { DurableAuthChallengeDelivery1793005000000 } from '../migrations/1793005000000-DurableAuthChallengeDelivery';
import { LeasedAuthChallengeDelivery1793006000000 } from '../migrations/1793006000000-LeasedAuthChallengeDelivery';
import { AuthChallengeWorkerHeartbeat1793007000000 } from '../migrations/1793007000000-AuthChallengeWorkerHeartbeat';
import { AuthChallengeContinuation1793700000000 } from '../migrations/1793700000000-AuthChallengeContinuation';
import { EmailChanges1795400000000 } from '../migrations/1795400000000-EmailChanges';

const integration = env.PG_INTEGRATION_URL ? describe : describe.skip;

/**
 * Live producers (registration, resend, recovery, login codes) fail closed
 * unless the delivery worker is alive and keeping up. One undeliverable
 * recipient waiting out its retry delay must not take registration down for
 * everyone.
 */
integration('auth challenge delivery worker readiness on PostgreSQL', () => {
  let admin: DataSource;
  let db: DataSource;
  let schema: string;
  let delivery: AuthChallengeDeliveryService;
  let mail: jest.Mock;

  beforeAll(async () => {
    admin = new DataSource({ type: 'postgres', url: env.PG_INTEGRATION_URL });
    await admin.initialize();
    await admin.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
  });

  beforeEach(async () => {
    schema = `worker_readiness_${randomUUID().replaceAll('-', '')}`;
    await admin.query(`CREATE SCHEMA "${schema}"`);
    db = new DataSource({
      type: 'postgres',
      url: env.PG_INTEGRATION_URL,
      extra: { options: `-c search_path=${schema},public` },
      synchronize: false,
    });
    await db.initialize();
    await db.query(`CREATE TABLE users (
      id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
      email varchar NOT NULL UNIQUE, password varchar NOT NULL, first_name varchar NOT NULL, last_name varchar NOT NULL,
      account_status varchar NOT NULL DEFAULT 'pending_verification'
    )`);
    // Only the constraint the email-change migration replaces.
    await db.query(`CREATE TABLE auth_security_events (
      id uuid PRIMARY KEY DEFAULT uuid_generate_v4(), event_type varchar NOT NULL,
      CONSTRAINT "CHK_auth_security_events_type" CHECK (event_type <> '')
    )`);
    const runner = db.createQueryRunner();
    await runner.connect();
    try {
      await new AuthChallengeFoundation1793000000000().up(runner);
      await new DurableAuthChallengeDelivery1793005000000().up(runner);
      await new LeasedAuthChallengeDelivery1793006000000().up(runner);
      await new AuthChallengeWorkerHeartbeat1793007000000().up(runner);
      await new AuthChallengeContinuation1793700000000().up(runner);
      await runner.query(
        'ALTER TABLE auth_challenges ADD COLUMN continuation_transport varchar',
      );
      await new EmailChanges1795400000000().up(runner);
    } finally {
      await runner.release();
    }
    await heartbeat();
    const deliveryKey = randomBytes(32).toString('base64');
    const settings = {
      get: (name: string) => {
        if (name === 'AUTH_CHALLENGE_PEPPER')
          return 'worker-readiness-test-pepper-with-at-least-32-bytes';
        if (name === 'AUTH_CHALLENGE_DELIVERY_KEY') return deliveryKey;
        if (name === 'AUTH_CHALLENGE_FLOWS_ENABLED') return 'true';
        if (name === 'auth.recoveryContinuationUrl')
          return 'https://app.example.test/reset-password';
        if (name === 'mail.from.address') return 'no-reply@example.test';
        if (name === 'app.name') return 'OHealth';
        return undefined;
      },
    } as ConfigService;
    mail = jest.fn().mockResolvedValue(undefined);
    delivery = new AuthChallengeDeliveryService(
      db,
      settings,
      new AuthChallengeService(db, settings),
      { sendMail: mail } as unknown as EmailService,
      new AuthSecurityAuditService(db),
      new EmailDestinationService(settings),
    );
  });

  afterEach(async () => {
    if (db?.isInitialized) await db.destroy();
    if (admin?.isInitialized && schema)
      await admin.query(`DROP SCHEMA "${schema}" CASCADE`);
  });
  afterAll(async () => {
    if (admin?.isInitialized) await admin.destroy();
  });

  /** Mirrors the continuous worker's aggregate-only heartbeat upsert. */
  async function heartbeat(
    ageSeconds = 0,
    oldestPendingSeconds = 0,
    expiredLeases = 0,
  ): Promise<void> {
    await db.query(
      'INSERT INTO auth_challenge_worker_heartbeat ' +
        '(id, last_seen_at, pending, oldest_pending_seconds, expired_leases) ' +
        "VALUES ('delivery', now() - ($1::integer * interval '1 second'), 0, $2, $3) " +
        'ON CONFLICT (id) DO UPDATE SET last_seen_at = EXCLUDED.last_seen_at, ' +
        'oldest_pending_seconds = EXCLUDED.oldest_pending_seconds, ' +
        'expired_leases = EXCLUDED.expired_leases',
      [ageSeconds, oldestPendingSeconds, expiredLeases],
    );
  }

  /** Registers a pending account and queues its verification code. */
  async function register(): Promise<string> {
    const userId = randomUUID();
    await db.query(
      'INSERT INTO users (id, email, password, first_name, last_name) VALUES ($1,$2,$3,$4,$5)',
      [userId, `${randomUUID()}@example.test`, 'hash', 'Ada', 'Okafor'],
    );
    const issued = await db.transaction((manager) =>
      delivery.queueInTransaction(
        manager,
        { id: userId } as Pick<User, 'id'>,
        AuthChallengePurpose.CONTACT_VERIFICATION,
      ),
    );
    return issued.challengeId;
  }

  async function ageDelivery(
    challengeId: string,
    createdSecondsAgo: number,
    dueInSeconds: number,
    attempts = 0,
  ): Promise<void> {
    await db.query(
      'UPDATE auth_challenge_deliveries SET ' +
        "created_at = now() - ($2::integer * interval '1 second'), " +
        "available_at = now() + ($3::integer * interval '1 second'), " +
        'attempts = $4 WHERE challenge_id = $1',
      [challengeId, createdSecondsAgo, dueInSeconds, attempts],
    );
  }

  it('is ready with a fresh heartbeat and an empty queue', async () => {
    await expect(delivery.assertWorkerReady()).resolves.toBeUndefined();
  });

  it('fails closed when no worker has ever checked in', async () => {
    await db.query('DELETE FROM auth_challenge_worker_heartbeat');
    await expect(delivery.assertWorkerReady()).rejects.toThrow(
      'worker is not healthy',
    );
    await expect(register()).rejects.toThrow('worker is not healthy');
    expect(
      await db.query('SELECT count(*)::integer AS n FROM auth_challenges'),
    ).toEqual([{ n: 0 }]);
  });

  it('fails closed when the worker heartbeat is stale', async () => {
    await heartbeat(90);
    await expect(delivery.assertWorkerReady()).rejects.toThrow(
      'worker is not healthy',
    );
  });

  it('fails closed while the worker reports an expired processing lease', async () => {
    await heartbeat(0, 0, 1);
    await expect(delivery.assertWorkerReady()).rejects.toThrow(
      'worker is not healthy',
    );
  });

  it('fails closed when a due delivery has waited 120 seconds unclaimed', async () => {
    const stuck = await register();
    // Due for a minute: the worker is merely behind, still ready.
    await ageDelivery(stuck, 60, -60);
    await expect(delivery.assertWorkerReady()).resolves.toBeUndefined();
    // Due for three minutes behind a fresh heartbeat: a genuinely stuck
    // backlog (claims failing or far slower than intake).
    await ageDelivery(stuck, 180, -180);
    await expect(delivery.assertWorkerReady()).rejects.toThrow(
      'worker is not healthy',
    );
    await expect(register()).rejects.toThrow('worker is not healthy');
  });

  it('stays ready while a single delivery waits out its retry delay', async () => {
    const retrying = await register();
    // Six minutes old after three provider rejections; next attempt in 90s.
    // The heartbeat's total pending age is telemetry only.
    await ageDelivery(retrying, 360, 90, 3);
    await heartbeat(0, 360, 0);
    await expect(delivery.assertWorkerReady()).resolves.toBeUndefined();
    await expect(register()).resolves.toEqual(expect.any(String));
    // Retry delay just elapsed; the worker has not reached it yet.
    await ageDelivery(retrying, 480, -10, 3);
    await expect(delivery.assertWorkerReady()).resolves.toBeUndefined();
  });

  it('does not let a provider-rejected recipient block other registrations', async () => {
    const rejected = await register();
    mail.mockRejectedValueOnce(new Error('provider rejected recipient'));
    await expect(delivery.dispatchBatch(1)).resolves.toEqual({
      accepted: 0,
      retried: 1,
      discarded: 0,
    });
    const [row] = await db.query(
      'SELECT status, attempts, available_at > now() AS waiting ' +
        'FROM auth_challenge_deliveries WHERE challenge_id = $1',
      [rejected],
    );
    expect(row).toEqual({ status: 'pending', attempts: 1, waiting: true });
    // Previously, age from created_at made this a platform-wide outage.
    await db.query(
      "UPDATE auth_challenge_deliveries SET created_at = now() - interval '5 minutes' " +
        'WHERE challenge_id = $1',
      [rejected],
    );
    await heartbeat(0, 300, 0);
    await expect(delivery.assertWorkerReady()).resolves.toBeUndefined();
    await expect(register()).resolves.toEqual(expect.any(String));
    // If the worker then stops claiming once it is due, readiness fails.
    await db.query(
      "UPDATE auth_challenge_deliveries SET available_at = now() - interval '3 minutes' " +
        'WHERE challenge_id = $1',
      [rejected],
    );
    await expect(delivery.assertWorkerReady()).rejects.toThrow(
      'worker is not healthy',
    );
  });
});
