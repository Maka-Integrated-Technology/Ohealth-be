import { randomBytes } from 'node:crypto';

import { ConfigService } from '@nestjs/config';
import { DataSource, EntityManager } from 'typeorm';

import { EmailService } from '../../email/email.service';
import { User } from '../../user/entities/user.entity';
import { EmailDestinationService } from '../email-change/email-destination';

import { AuthChallengeDeliveryService } from './auth-challenge-delivery.service';
import { AuthChallengePurpose } from './auth-challenge.entity';
import { AuthChallengeService } from './auth-challenge.service';

describe('leased and encrypted authentication delivery', () => {
  const key = randomBytes(32).toString('base64');
  const challengeId = 'f64031c5-70e4-4b37-a92c-f193e59a6621';
  const issued = { challengeId, code: '001234', expiresAt: new Date() };
  const manager = {
    queryRunner: { isTransactionActive: true },
    query: jest.fn(),
  };
  let transactionsActive = 0;
  const transaction = jest.fn(
    async (callback: (manager: EntityManager) => Promise<unknown>) => {
      transactionsActive++;
      try {
        return await callback(manager as unknown as EntityManager);
      } finally {
        transactionsActive--;
      }
    },
  );
  const issueInTransaction = jest.fn();
  const sendMail = jest.fn();
  const recordInTransaction = jest.fn();
  const config = {
    get: jest.fn((name: string) => {
      if (name === 'AUTH_CHALLENGE_DELIVERY_KEY') return key;
      if (name === 'mail.from.address') return 'no-reply@ohealth.test';
      if (name === 'mail.from.name') return 'OHealth';
      if (name === 'app.name') return 'OHealth';
      if (name === 'auth.recoveryContinuationUrl') {
        return 'https://app.ohealth.test/reset-password';
      }
      return undefined;
    }),
  };
  const service = new AuthChallengeDeliveryService(
    { transaction } as unknown as DataSource,
    config as unknown as ConfigService,
    { issueInTransaction } as unknown as AuthChallengeService,
    { sendMail } as unknown as EmailService,
    { recordInTransaction } as never,
    new EmailDestinationService(config as unknown as ConfigService),
  );
  const user = { id: '4b659a6c-9d3f-4cec-8122-2dccfae3095d' } as User;
  const destinations = new EmailDestinationService(
    config as unknown as ConfigService,
  );

  async function encryptedRow(
    overrides: Record<string, unknown> = {},
    purpose = AuthChallengePurpose.CONTACT_VERIFICATION,
  ): Promise<Record<string, unknown>> {
    manager.query.mockResolvedValue([]);
    await service.queueInTransaction(
      manager as unknown as EntityManager,
      user,
      purpose,
    );
    const args = manager.query.mock.calls[0][1] as string[];
    manager.query.mockReset();
    return {
      challenge_id: challengeId,
      iv: args[1],
      ciphertext: args[2],
      tag: args[3],
      purpose,
      subject_user_id: user.id,
      expires_at: new Date(Date.now() + 600000),
      consumed_at: null,
      email: 'patient@example.test',
      first_name: 'Ada',
      attempts: 0,
      ...overrides,
    };
  }

  function prepareClaim(row: Record<string, unknown> | null): void {
    manager.query.mockImplementation(async (sql: string) => {
      if (sql.startsWith('SELECT d.challenge_id')) return row ? [row] : [];
      if (sql.includes('SELECT count(*)::integer AS updated'))
        return [{ updated: 1 }];
      return [];
    });
  }

  beforeEach(() => {
    jest.clearAllMocks();
    transactionsActive = 0;
    manager.queryRunner.isTransactionActive = true;
    manager.query.mockResolvedValue([]);
    issueInTransaction.mockResolvedValue({
      ...issued,
      expiresAt: new Date(Date.now() + 600000),
    });
    sendMail.mockResolvedValue(undefined);
    recordInTransaction.mockResolvedValue(undefined);
    config.get.mockImplementation((name: string) => {
      if (name === 'AUTH_CHALLENGE_DELIVERY_KEY') return key;
      if (name === 'mail.from.address') return 'no-reply@ohealth.test';
      if (name === 'mail.from.name') return 'OHealth';
      if (name === 'app.name') return 'OHealth';
      if (name === 'auth.recoveryContinuationUrl') {
        return 'https://app.ohealth.test/reset-password';
      }
      return undefined;
    });
  });

  it('rejects missing encryption key before creating the challenge', async () => {
    config.get.mockReturnValue(undefined);
    await expect(
      service.queueInTransaction(
        manager as unknown as EntityManager,
        user,
        AuthChallengePurpose.CONTACT_VERIFICATION,
      ),
    ).rejects.toThrow('AUTH_CHALLENGE_DELIVERY_KEY');
    expect(issueInTransaction).not.toHaveBeenCalled();
  });

  it('rejects the disabled feature flag before looking up worker health', async () => {
    await expect(
      service.assertLiveFlowReady(manager as unknown as EntityManager),
    ).rejects.toThrow('live flows are disabled');
    expect(manager.query).not.toHaveBeenCalled();
  });

  it('accepts a healthy enabled worker before account eligibility checks', async () => {
    config.get.mockImplementation((name: string) => {
      if (name === 'AUTH_CHALLENGE_DELIVERY_KEY') return key;
      if (name === 'AUTH_CHALLENGE_FLOWS_ENABLED') return 'true';
      if (name === 'auth.recoveryContinuationUrl') {
        return 'https://app.ohealth.test/reset-password';
      }
      return undefined;
    });
    manager.query.mockResolvedValue([{ id: 'delivery' }]);
    await expect(
      service.assertLiveFlowReady(manager as unknown as EntityManager),
    ).resolves.toBeUndefined();
    expect(manager.query).toHaveBeenCalledWith(
      expect.stringContaining('auth_challenge_worker_heartbeat'),
    );
  });

  it('measures backlog from when a delivery became due, not when it was created', async () => {
    manager.query.mockResolvedValue([{ id: 'delivery' }]);
    await service.assertWorkerReady(manager as unknown as EntityManager);
    const sql = manager.query.mock.calls[0][0] as string;
    expect(sql).toContain("last_seen_at > now() - interval '30 seconds'");
    expect(sql).toContain('expired_leases = 0');
    expect(sql).toContain(
      "status = 'pending' AND available_at <= now() - interval '120 seconds'",
    );
    // A retry waiting on its delay keeps an old created_at; that must not
    // make the whole platform unready.
    expect(sql).not.toContain('created_at');
    expect(sql).not.toContain('oldest_pending_seconds');
  });

  it('refuses live challenge issuance without a healthy dispatcher', async () => {
    config.get.mockImplementation((name: string) => {
      if (name === 'AUTH_CHALLENGE_DELIVERY_KEY') return key;
      if (name === 'AUTH_CHALLENGE_FLOWS_ENABLED') return 'true';
      if (name === 'auth.recoveryContinuationUrl') {
        return 'https://app.ohealth.test/reset-password';
      }
      return undefined;
    });
    manager.query.mockResolvedValue([]);
    await expect(
      service.queueInTransaction(
        manager as unknown as EntityManager,
        user,
        AuthChallengePurpose.CONTACT_VERIFICATION,
      ),
    ).rejects.toThrow('worker is not healthy');
    expect(issueInTransaction).not.toHaveBeenCalled();
    expect(manager.query).toHaveBeenCalledWith(
      expect.stringContaining('auth_challenge_worker_heartbeat'),
    );
  });

  it('requires a caller-owned transaction and only stores ciphertext', async () => {
    manager.queryRunner.isTransactionActive = false;
    await expect(
      service.queueInTransaction(
        manager as unknown as EntityManager,
        user,
        AuthChallengePurpose.CONTACT_VERIFICATION,
      ),
    ).rejects.toThrow('database transaction');
    manager.queryRunner.isTransactionActive = true;
    const row = await encryptedRow();
    expect(row.ciphertext).toMatch(/^[a-f0-9]{12}$/);
    expect(row.iv).toMatch(/^[a-f0-9]{24}$/);
    expect(JSON.stringify(row)).not.toContain('001234');
  });

  it('commits the lease before sending and finalizes in a new transaction', async () => {
    const row = await encryptedRow();
    prepareClaim(row);
    sendMail.mockImplementation(async () => {
      expect(transactionsActive).toBe(0);
    });

    expect(await service.dispatchBatch(1)).toEqual({
      accepted: 1,
      retried: 0,
      discarded: 0,
    });
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        templateData: expect.objectContaining({ code: '001234' }),
      }),
    );
    expect(transaction).toHaveBeenCalledTimes(2);
    const updates = manager.query.mock.calls.filter(([sql]) =>
      (sql as string).includes('UPDATE auth_challenge_deliveries'),
    );
    expect(updates).toHaveLength(2);
    expect(updates[0][0]).toContain("status = 'processing'");
    expect(updates[1][0]).toContain('lease_token = $2');
    expect(updates[1][0]).toContain('ciphertext = CASE');
  });

  it('uses the dedicated login template and audits accepted delivery', async () => {
    const row = await encryptedRow({}, AuthChallengePurpose.LOGIN_VERIFICATION);
    prepareClaim(row);

    expect(await service.dispatchBatch(1)).toMatchObject({ accepted: 1 });
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        subject: 'Your OHealth login code',
        templateNameID: 'login-code.njk',
        templateData: expect.objectContaining({ code: '001234' }),
      }),
    );
    expect(recordInTransaction).toHaveBeenCalledWith(
      manager,
      expect.objectContaining({
        subject_user_id: user.id,
      }),
    );
  });

  it('delivers email-change proof only to the encrypted candidate address', async () => {
    const row = await encryptedRow(
      {
        lineage_id: challengeId,
        ...destinations.encrypt(challengeId, 'candidate@example.test'),
      },
      AuthChallengePurpose.EMAIL_CHANGE,
    );
    expect(JSON.stringify(row)).not.toContain('candidate@example.test');
    prepareClaim(row);
    expect(await service.dispatchBatch(1)).toMatchObject({ accepted: 1 });
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: [{ email: 'candidate@example.test', name: 'Ada' }],
        subject: 'Confirm your OHealth email change',
        templateNameID: 'email-change.njk',
      }),
    );
    expect(sendMail).not.toHaveBeenCalledWith(
      expect.objectContaining({
        to: [{ email: 'patient@example.test', name: 'Ada' }],
      }),
    );
  });

  it('builds recovery continuation from the configured HTTPS URL with only the opaque handle', async () => {
    const row = await encryptedRow({}, AuthChallengePurpose.PASSWORD_RECOVERY);
    prepareClaim(row);

    expect(await service.dispatchBatch(1)).toMatchObject({ accepted: 1 });
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        templateData: expect.objectContaining({
          reset_url:
            'https://app.ohealth.test/reset-password?challenge_id=' +
            challengeId,
        }),
      }),
    );
    const resetUrl = sendMail.mock.calls[0][0].templateData.reset_url as string;
    expect(resetUrl).not.toContain('001234');
  });

  it('rejects an injectable recovery continuation URL at configuration time', () => {
    config.get.mockImplementation((name: string) => {
      if (name === 'AUTH_CHALLENGE_DELIVERY_KEY') return key;
      if (name === 'auth.recoveryContinuationUrl') {
        return 'https://attacker.test/reset?next=https://ohealth.test';
      }
      return undefined;
    });
    expect(() => service.assertConfigured()).toThrow(
      'without credentials, query, or fragment',
    );
  });

  it('does not hold the DB transaction while the provider is delayed', async () => {
    const row = await encryptedRow();
    prepareClaim(row);
    let releaseProvider: () => void = () => undefined;
    const provider = new Promise<void>((resolve) => {
      releaseProvider = resolve;
    });
    sendMail.mockImplementation(() => {
      expect(transactionsActive).toBe(0);
      return provider;
    });
    const pending = service.dispatchBatch(1);
    for (let i = 0; i < 8 && sendMail.mock.calls.length === 0; i++) {
      await Promise.resolve();
    }
    expect(sendMail).toHaveBeenCalledTimes(1);
    expect(transactionsActive).toBe(0);
    expect(transaction).toHaveBeenCalledTimes(1);
    releaseProvider();
    expect(await pending).toMatchObject({ accepted: 1 });
    expect(transaction).toHaveBeenCalledTimes(2);
  });

  it('retries a provider outage without exposing the code to SQL', async () => {
    const row = await encryptedRow();
    prepareClaim(row);
    sendMail.mockRejectedValueOnce(new Error('provider unavailable'));
    expect(await service.dispatchBatch(1)).toEqual({
      accepted: 0,
      retried: 1,
      discarded: 0,
    });
    expect(JSON.stringify(manager.query.mock.calls)).not.toContain('001234');
    expect(JSON.stringify(manager.query.mock.calls)).not.toContain(
      'patient@example.test',
    );
  });

  it('discards expired challenges without sending mail', async () => {
    prepareClaim(
      await encryptedRow({ expires_at: new Date(Date.now() - 1000) }),
    );
    expect(await service.dispatchBatch(1)).toEqual({
      accepted: 0,
      retried: 0,
      discarded: 1,
    });
    expect(sendMail).not.toHaveBeenCalled();
  });

  it('refuses to report acceptance when lease fencing fails', async () => {
    prepareClaim(await encryptedRow());
    manager.query.mockImplementation(async (sql: string) => {
      if (sql.startsWith('SELECT d.challenge_id')) {
        return [
          {
            ...(await encryptedRow()),
          },
        ];
      }
      if (sql.includes('SELECT count(*)::integer AS updated'))
        return [{ updated: 0 }];
      return [];
    });
    // Override the SELECT separately; a stolen lease must never be finalized.
    const row = await encryptedRow();
    prepareClaim(row);
    manager.query.mockImplementation(async (sql: string) => {
      if (sql.startsWith('SELECT d.challenge_id')) return [row];
      if (sql.includes('RETURNING challenge_id')) return [];
      return [];
    });
    expect(await service.dispatchBatch(1)).toEqual({
      accepted: 0,
      retried: 0,
      discarded: 0,
    });
  });
});
