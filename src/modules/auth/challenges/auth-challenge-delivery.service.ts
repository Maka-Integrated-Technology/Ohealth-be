import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  randomUUID,
} from 'node:crypto';

import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource, EntityManager } from 'typeorm';

import { EmailTemplateID } from '../../../constants/email-constants';
import { EmailService } from '../../email/email.service';
import { User } from '../../user/entities/user.entity';
import {
  EmailDestinationService,
  IEncryptedEmail,
} from '../email-change/email-destination';
import { AuthSecurityAuditService } from '../security-audit/auth-security-audit.service';
import {
  AuthSecurityEventOutcome,
  AuthSecurityEventType,
} from '../security-audit/auth-security-event.enum';

import { AuthChallengePurpose } from './auth-challenge.entity';
import { AuthChallengeService } from './auth-challenge.service';

const MAX_BATCH_SIZE = 10;
const MAX_ATTEMPTS = 5;
const LEASE_SECONDS = 90;
const SEND_TIMEOUT_MS = 30_000;
const COOLDOWN_SECONDS = 60;

interface IPendingDelivery {
  challenge_id: string;
  iv: string;
  ciphertext: string;
  tag: string;
  purpose: AuthChallengePurpose;
  expires_at: Date;
  consumed_at: Date | null;
  email: string;
  first_name: string;
  subject_user_id: string;
  attempts: number;
  lineage_id: string;
  destination_iv: string | null;
  destination_ciphertext: string | null;
  destination_tag: string | null;
}

/**
 * Internal #75 delivery boundary. A producer must persist the challenge,
 * encrypted recovery envelope, and any parent identity/outbox changes using
 * the SAME transaction. No secret or account address enters outbox JSON.
 *
 * Delivery is at-least-once: provider acceptance followed by a DB crash can
 * result in a repeat email. Consumers must never treat queuing as "sent".
 */
@Injectable()
export class AuthChallengeDeliveryService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly config: ConfigService,
    private readonly challenges: AuthChallengeService,
    private readonly email: EmailService,
    private readonly audit: AuthSecurityAuditService,
    private readonly destinations: EmailDestinationService,
  ) {}

  /** Validate the AES-GCM secret before any public or worker action. */
  assertConfigured(): void {
    this.getEncryptionKey();
    this.getRecoveryContinuationUrl('00000000-0000-4000-8000-000000000000');
  }

  /** A live caller must never issue when disabled, misconfigured or unwatched. */
  async assertLiveFlowReady(manager?: EntityManager): Promise<void> {
    if (this.config.get<string>('AUTH_CHALLENGE_FLOWS_ENABLED') !== 'true') {
      throw new Error('Auth challenge live flows are disabled.');
    }
    this.assertConfigured();
    await this.assertWorkerReady(manager);
  }

  /**
   * Live producers are disabled if no healthy dispatcher has checked in, or
   * if a delivery has been due for 120 seconds without being claimed. Age
   * counts from `available_at`, not `created_at`: a delivery waiting out its
   * retry delay is not a stuck backlog and must not block every producer.
   */
  async assertWorkerReady(manager?: EntityManager): Promise<void> {
    const query = manager ?? this.dataSource;
    const rows: Array<{ id: string }> = await query.query(
      'SELECT id FROM auth_challenge_worker_heartbeat ' +
        "WHERE id = 'delivery' AND last_seen_at > now() - interval '30 seconds' " +
        'AND expired_leases = 0 AND NOT EXISTS (' +
        'SELECT 1 FROM auth_challenge_deliveries ' +
        "WHERE status = 'pending' AND available_at <= now() - interval '120 seconds')",
    );
    if (!rows.length) {
      throw new Error('Auth challenge delivery worker is not healthy.');
    }
  }

  async queueInTransaction(
    manager: EntityManager,
    user: Pick<User, 'id'>,
    purpose: AuthChallengePurpose,
  ): Promise<{
    challengeId: string;
    resendAfterSeconds: number;
    expiresInSeconds: number;
  }> {
    if (!manager.queryRunner?.isTransactionActive) {
      throw new Error('Challenge delivery requires a database transaction.');
    }
    // Validate deployment readiness BEFORE issuing or superseding a code.
    const key = this.getEncryptionKey();
    if (this.config.get<string>('AUTH_CHALLENGE_FLOWS_ENABLED') === 'true') {
      await this.assertWorkerReady(manager);
    }
    const challenge = await this.challenges.issueInTransaction(
      manager,
      user.id,
      purpose,
    );
    await this.stageEnvelope(
      manager,
      challenge.challengeId,
      purpose,
      challenge.code,
      key,
    );
    return {
      challengeId: challenge.challengeId,
      resendAfterSeconds: COOLDOWN_SECONDS,
      expiresInSeconds: Math.max(
        1,
        Math.ceil((challenge.expiresAt.getTime() - Date.now()) / 1000),
      ),
    };
  }

  async stageEmailChangeInTransaction(
    manager: EntityManager,
    challengeId: string,
    code: string,
  ): Promise<void> {
    if (!manager.queryRunner?.isTransactionActive)
      throw new Error('Challenge delivery requires a database transaction.');
    await this.stageEnvelope(
      manager,
      challengeId,
      AuthChallengePurpose.EMAIL_CHANGE,
      code,
      this.getEncryptionKey(),
    );
  }

  async replaceInTransaction(
    manager: EntityManager,
    challengeId: string,
    purpose: AuthChallengePurpose,
  ): Promise<{
    challengeId: string;
    resendAfterSeconds: number;
    expiresInSeconds: number;
  }> {
    if (!manager.queryRunner?.isTransactionActive) {
      throw new Error('Challenge delivery requires a database transaction.');
    }
    const key = this.getEncryptionKey();
    if (this.config.get<string>('AUTH_CHALLENGE_FLOWS_ENABLED') === 'true') {
      await this.assertWorkerReady(manager);
    }
    const replacement = await this.challenges.replaceInTransaction(
      manager,
      challengeId,
      purpose,
    );
    if (replacement.created && replacement.code) {
      await this.stageEnvelope(
        manager,
        replacement.challengeId,
        purpose,
        replacement.code,
        key,
      );
    }
    return {
      challengeId: replacement.challengeId,
      resendAfterSeconds: replacement.resendAfterSeconds,
      expiresInSeconds: Math.max(
        1,
        Math.ceil((replacement.expiresAt.getTime() - Date.now()) / 1000),
      ),
    };
  }

  /**
   * Claim-and-lease is committed BEFORE provider I/O, which must never
   * occupy a PostgreSQL connection or lock. Each attempt has a fencing token
   * and leases can be reclaimed after a worker crash.
   *
   * Provider acceptance is at-least-once, not exactly-once. A timeout can
   * race with provider delivery; never report an unpersisted acceptance.
   */
  async dispatchBatch(
    batchSize = 5,
  ): Promise<{ accepted: number; retried: number; discarded: number }> {
    if (
      !Number.isInteger(batchSize) ||
      batchSize < 1 ||
      batchSize > MAX_BATCH_SIZE
    ) {
      throw new BadRequestException('Invalid challenge delivery batch size.');
    }
    const key = this.getEncryptionKey();
    const counts = { accepted: 0, retried: 0, discarded: 0 };
    for (let index = 0; index < batchSize; index++) {
      const claim = await this.claim();
      if (!claim) break;
      let outcome: 'accepted' | 'retried' | 'discarded';
      if (
        claim.terminal ||
        claim.consumed_at ||
        new Date(claim.expires_at) <= new Date()
      ) {
        outcome = 'discarded';
      } else {
        try {
          const decipher = createDecipheriv(
            'aes-256-gcm',
            key,
            Buffer.from(claim.iv, 'hex'),
          );
          decipher.setAAD(
            this.additionalData(claim.challenge_id, claim.purpose),
          );
          decipher.setAuthTag(Buffer.from(claim.tag, 'hex'));
          const code = Buffer.concat([
            decipher.update(Buffer.from(claim.ciphertext, 'hex')),
            decipher.final(),
          ]).toString('utf8');
          if (!/^\d{6}$/.test(code)) {
            throw new Error('Invalid challenge envelope.');
          }
          const destination =
            claim.purpose === AuthChallengePurpose.EMAIL_CHANGE
              ? this.destinations.decrypt(
                  claim.lineage_id,
                  claim as IEncryptedEmail,
                )
              : claim.email;
          const fromAddress = this.config.get<string>('mail.from.address');
          if (!fromAddress) throw new Error('Email sender not configured.');
          const fromName = this.config.get<string>('mail.from.name');
          const appName = this.config.get<string>('app.name') || 'OHealth';
          const recovery =
            claim.purpose === AuthChallengePurpose.PASSWORD_RECOVERY;
          const login =
            claim.purpose === AuthChallengePurpose.LOGIN_VERIFICATION;
          const frontEndUrl = this.config.get<string>('frontend.url');

          // No active DB transaction while waiting on SMTP/Resend.
          await this.sendWithTimeout({
            from: { email: fromAddress, name: fromName },
            to: [{ email: destination, name: claim.first_name }],
            subject: recovery
              ? 'Reset your ' + appName + ' password'
              : login
                ? 'Your ' + appName + ' login code'
                : claim.purpose === AuthChallengePurpose.EMAIL_CHANGE
                  ? 'Confirm your ' + appName + ' email change'
                  : 'Verify your ' + appName + ' account',
            templateNameID: recovery
              ? EmailTemplateID.OTP
              : login
                ? EmailTemplateID.LOGIN_CODE
                : claim.purpose === AuthChallengePurpose.EMAIL_CHANGE
                  ? EmailTemplateID.EMAIL_CHANGE
                  : EmailTemplateID.VERIFICATION_CODE,
            templateData: recovery
              ? {
                  name: claim.first_name,
                  app_name: appName,
                  otp: code,
                  otp_digits: code.split(''),
                  challenge_id: claim.challenge_id,
                  reset_url: this.getRecoveryContinuationUrl(
                    claim.challenge_id,
                  ),
                  expiry_minutes: 10,
                }
              : login
                ? {
                    name: claim.first_name,
                    app_name: appName,
                    code,
                    challenge_id: claim.challenge_id,
                    expiry_minutes: 10,
                  }
                : {
                    name: claim.first_name,
                    app_name: appName,
                    code,
                    challenge_id: claim.challenge_id,
                    verification_url:
                      claim.purpose === AuthChallengePurpose.EMAIL_CHANGE
                        ? undefined
                        : frontEndUrl
                          ? frontEndUrl +
                            '/verify-email?challenge_id=' +
                            encodeURIComponent(claim.challenge_id)
                          : undefined,
                    expiry_minutes: 10,
                  },
          });
          outcome = 'accepted';
        } catch {
          // Redact recipient, code, transport and provider error details.
          outcome =
            Number(claim.attempts) < MAX_ATTEMPTS ? 'retried' : 'discarded';
        }
      }
      // A stale worker cannot finalize a lease reclaimed by another worker.
      if (
        await this.finalize(
          claim.challenge_id,
          claim.lease_token,
          claim.purpose,
          claim.subject_user_id,
          outcome,
        )
      ) {
        counts[outcome]++;
      }
    }
    return counts;
  }

  private async claim(): Promise<
    (IPendingDelivery & { lease_token: string; terminal: boolean }) | null
  > {
    return this.dataSource.transaction(async (manager) => {
      await manager.query(
        'DELETE FROM auth_email_changes WHERE expires_at <= now()',
      );
      const rows: IPendingDelivery[] = await manager.query(
        'SELECT d.challenge_id, d.iv, d.ciphertext, d.tag, d.attempts, ' +
          'c.purpose, c.subject_user_id, c.expires_at, c.consumed_at, c.lineage_id, ' +
          'x.destination_iv, x.destination_ciphertext, x.destination_tag, ' +
          'u.email, u.first_name ' +
          'FROM auth_challenge_deliveries d ' +
          'JOIN auth_challenges c ON c.id = d.challenge_id ' +
          'JOIN users u ON u.id = c.subject_user_id ' +
          'LEFT JOIN auth_email_changes x ON x.lineage_id = c.lineage_id ' +
          'WHERE (d.status = $1 AND d.available_at <= now()) ' +
          'OR (d.status = $2 AND d.lease_expires_at <= now()) ' +
          'ORDER BY d.available_at, d.created_at LIMIT 1 ' +
          'FOR UPDATE OF d SKIP LOCKED',
        ['pending', 'processing'],
      );
      const delivery = rows[0];
      if (!delivery) return null;
      const leaseToken = randomUUID();
      await manager.query(
        'UPDATE auth_challenge_deliveries ' +
          "SET status = 'processing', lease_token = $2, " +
          "lease_expires_at = now() + ($3::integer * interval '1 second'), " +
          'attempts = LEAST(attempts + 1, $4) WHERE challenge_id = $1',
        [delivery.challenge_id, leaseToken, LEASE_SECONDS, MAX_ATTEMPTS],
      );
      return {
        ...delivery,
        attempts: Number(delivery.attempts) + 1,
        lease_token: leaseToken,
        // A worker that died during its last allowed attempt must not
        // restart unlimited sends each time its expired lease is reclaimed.
        terminal: Number(delivery.attempts) >= MAX_ATTEMPTS,
      };
    });
  }

  private async finalize(
    challengeId: string,
    leaseToken: string,
    purpose: AuthChallengePurpose,
    subjectUserId: string,
    outcome: 'accepted' | 'retried' | 'discarded',
  ): Promise<boolean> {
    return this.dataSource.transaction(async (manager) => {
      const rows: Array<{ updated: number }> = await manager.query(
        'WITH finalized AS (UPDATE auth_challenge_deliveries SET ' +
          "status = CASE WHEN $3 = 'retried' THEN 'pending' ELSE $3 END, " +
          'lease_token = NULL, lease_expires_at = NULL, ' +
          "available_at = CASE WHEN $3 = 'retried' " +
          "THEN now() + interval '120 seconds' ELSE available_at END, " +
          "iv = CASE WHEN $3 = 'retried' THEN iv ELSE NULL END, " +
          "ciphertext = CASE WHEN $3 = 'retried' THEN ciphertext ELSE NULL END, " +
          "tag = CASE WHEN $3 = 'retried' THEN tag ELSE NULL END, " +
          "accepted_at = CASE WHEN $3 = 'accepted' THEN now() ELSE NULL END " +
          "WHERE challenge_id = $1 AND lease_token = $2 AND status = 'processing' " +
          'RETURNING challenge_id) ' +
          'SELECT count(*)::integer AS updated FROM finalized',
        [challengeId, leaseToken, outcome],
      );
      const updated = rows[0]?.updated === 1;
      if (updated && purpose === AuthChallengePurpose.LOGIN_VERIFICATION) {
        await this.audit.recordInTransaction(manager, {
          event_type: AuthSecurityEventType.LOGIN_CHALLENGE_DELIVERY,
          outcome:
            outcome === 'accepted'
              ? AuthSecurityEventOutcome.SUCCEEDED
              : outcome === 'retried'
                ? AuthSecurityEventOutcome.FAILED
                : AuthSecurityEventOutcome.DENIED,
          subject_user_id: subjectUserId,
        });
      }
      return updated;
    });
  }

  private async sendWithTimeout(
    options: Parameters<EmailService['sendMail']>[0],
  ): Promise<void> {
    let timeout: NodeJS.Timeout | undefined;
    try {
      await Promise.race([
        this.email.sendMail(options),
        new Promise<never>((_resolve, reject) => {
          timeout = setTimeout(
            () => reject(new Error('Challenge delivery timeout.')),
            SEND_TIMEOUT_MS,
          );
        }),
      ]);
    } finally {
      if (timeout) clearTimeout(timeout);
    }
  }

  private additionalData(id: string, purpose: AuthChallengePurpose): Buffer {
    return Buffer.from('ohealth:challenge-delivery:v1:' + id + ':' + purpose);
  }

  private async stageEnvelope(
    manager: EntityManager,
    challengeId: string,
    purpose: AuthChallengePurpose,
    code: string,
    key: Buffer,
  ): Promise<void> {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    cipher.setAAD(this.additionalData(challengeId, purpose));
    const ciphertext = Buffer.concat([
      cipher.update(code, 'utf8'),
      cipher.final(),
    ]);
    await manager.query(
      'INSERT INTO auth_challenge_deliveries ' +
        '(challenge_id, iv, ciphertext, tag) VALUES ($1, $2, $3, $4)',
      [
        challengeId,
        iv.toString('hex'),
        ciphertext.toString('hex'),
        cipher.getAuthTag().toString('hex'),
      ],
    );
  }

  private getRecoveryContinuationUrl(challengeId: string): string {
    const configured = this.config.get<string>('auth.recoveryContinuationUrl');
    if (!configured) {
      throw new Error('AUTH_RECOVERY_CONTINUATION_URL is required.');
    }
    let url: URL;
    try {
      url = new URL(configured);
    } catch {
      throw new Error('AUTH_RECOVERY_CONTINUATION_URL must be a valid URL.');
    }
    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      url.origin === 'null'
    ) {
      throw new Error(
        'AUTH_RECOVERY_CONTINUATION_URL must be an HTTPS URL without credentials, query, or fragment.',
      );
    }
    url.searchParams.set('challenge_id', challengeId);
    return url.toString();
  }

  private getEncryptionKey(): Buffer {
    const secret = this.config.get<string>('AUTH_CHALLENGE_DELIVERY_KEY');
    if (typeof secret !== 'string' || !/^[A-Za-z0-9+/]{43}=$/.test(secret)) {
      throw new Error(
        'AUTH_CHALLENGE_DELIVERY_KEY must be a base64-encoded 32-byte key.',
      );
    }
    const key = Buffer.from(secret, 'base64');
    if (key.length !== 32 || key.toString('base64') !== secret) {
      throw new Error('Invalid challenge delivery key.');
    }
    return key;
  }
}
