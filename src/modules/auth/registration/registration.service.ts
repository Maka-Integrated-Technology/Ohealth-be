import { createHmac, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';

import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource, EntityManager } from 'typeorm';

import * as sysMsg from '../../../constants/system.messages';
import { LegalDocumentType } from '../../identity/enums/legal-document-type.enum';
import { OrganizationMembership } from '../../organization/entities/organization-membership.entity';
import { Organization } from '../../organization/entities/organization.entity';
import { OrganizationMembershipRole } from '../../organization/enums/organization-membership-role.enum';
import { OrganizationMembershipStatus } from '../../organization/enums/organization-membership-status.enum';
import { OrganizationVerificationStatus } from '../../organization/enums/organization-verification-status.enum';
import { AccountStatus } from '../../user/enums/account-status.enum';
import { AuthChallengeDeliveryService } from '../challenges/auth-challenge-delivery.service';
import { AuthChallengePurpose } from '../challenges/auth-challenge.entity';
import {
  AuthChallengeErrorCode,
  AuthChallengeException,
} from '../challenges/auth-challenge.error';
import { RegistrationPendingResponseDto } from '../contracts/auth-contract-response.dto';
import { RegisterAccountDto } from '../contracts/register-account.dto';
import { RegistrationBootstrapDto } from '../contracts/registration-bootstrap.dto';
import { SignupIntent } from '../enums/signup-intent.enum';
import { PasswordCredentialsService } from '../password-policy/password-credentials.service';
import { AuthSecurityAuditService } from '../security-audit/auth-security-audit.service';
import {
  AuthSecurityEventOutcome,
  AuthSecurityEventType,
} from '../security-audit/auth-security-event.enum';
import { SIGNUP_INTENT_DEFINITIONS } from '../signup-intent.policy';

import { AccountProvisioningService } from './account-provisioning.service';
import {
  IRegistrationLegalVersions,
  INormalizedRegistration,
  maskRegistrationEmail,
  normalizeRegistrationInput,
} from './registration-input.util';

interface IRegistrationMetadata {
  ipAddress?: string;
  userAgent?: string;
}

interface IRegistrationConfiguration extends IRegistrationLegalVersions {
  idempotencyPepper: string;
}

interface IRegistrationRetry {
  keyHash: string;
  fingerprint: string;
}

@Injectable()
export class RegistrationService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly config: ConfigService,
    private readonly passwords: PasswordCredentialsService,
    private readonly delivery: AuthChallengeDeliveryService,
    private readonly audit: AuthSecurityAuditService,
    private readonly provisioning: AccountProvisioningService,
  ) {}

  assertConfigured(): void {
    this.registrationConfiguration();
  }

  /** Public metadata; never expose the registration retry HMAC pepper. */
  getBootstrap(): RegistrationBootstrapDto {
    const configuration = this.registrationConfiguration();
    return {
      intents: Object.values(SignupIntent).map((intent) => ({
        intent,
        label: SIGNUP_INTENT_DEFINITIONS[intent].label,
      })),
      terms: {
        document_type: LegalDocumentType.TERMS_OF_SERVICE,
        version: configuration.terms.trim(),
      },
      privacy: {
        document_type: LegalDocumentType.PRIVACY_POLICY,
        version: configuration.privacy.trim(),
      },
    };
  }

  async register(
    dto: RegisterAccountDto,
    idempotencyKey?: string,
    metadata: IRegistrationMetadata = {},
  ): Promise<RegistrationPendingResponseDto> {
    const configuration = this.registrationConfiguration();
    const input = normalizeRegistrationInput(dto, configuration);
    const retry = idempotencyKey
      ? this.prepareIdempotency(
          idempotencyKey,
          dto.password,
          input,
          configuration.idempotencyPepper,
        )
      : null;

    try {
      await this.delivery.assertLiveFlowReady();
    } catch (error) {
      await this.audit.recordAttempt({
        event_type: AuthSecurityEventType.REGISTRATION,
        outcome: AuthSecurityEventOutcome.FAILED,
      });
      if (error instanceof HttpException) throw error;
      throw new AuthChallengeException(
        AuthChallengeErrorCode.SERVICE_TEMPORARILY_UNAVAILABLE,
        HttpStatus.SERVICE_UNAVAILABLE,
        30,
      );
    }
    const hashedPassword = await this.passwords.hashNewPassword(dto.password);
    try {
      return await this.dataSource.transaction(async (manager) => {
        if (retry) {
          await manager.query(
            'SELECT pg_advisory_xact_lock(hashtextextended($1, 0))',
            [retry.keyHash],
          );
          const receipts: Array<{
            request_fingerprint: string;
            user_id: string;
          }> = await manager.query(
            `SELECT request_fingerprint, user_id
             FROM registration_attempts
             WHERE request_key_hash = $1
             FOR UPDATE`,
            [retry.keyHash],
          );
          if (receipts.length) {
            const receipt = receipts[0];
            const users: Array<{
              email: string;
              account_status: AccountStatus;
            }> = await manager.query(
              `SELECT email, account_status
               FROM users
               WHERE id = $1
               FOR UPDATE`,
              [receipt.user_id],
            );
            if (!users.length) {
              throw new ConflictException('Registration retry is unavailable.');
            }
            const challenges: Array<{
              challenge_id: string;
              issued_at: Date;
              expires_at: Date;
            }> = await manager.query(
              `SELECT id AS challenge_id, issued_at, expires_at
               FROM auth_challenges
               WHERE subject_user_id = $1
                 AND purpose = $2
                 AND consumed_at IS NULL
                 AND expires_at > now()
               ORDER BY issued_at DESC
               LIMIT 1
               FOR UPDATE`,
              [receipt.user_id, AuthChallengePurpose.CONTACT_VERIFICATION],
            );
            return this.replay(
              {
                request_fingerprint: receipt.request_fingerprint,
                email: users[0].email,
                account_status: users[0].account_status,
                challenge_id: challenges[0]?.challenge_id ?? null,
                issued_at: challenges[0]?.issued_at ?? null,
                expires_at: challenges[0]?.expires_at ?? null,
              },
              retry.fingerprint,
            );
          }
        }

        await this.releaseUnverifiedEmail(manager, input.email);

        const acceptedAt = new Date();
        const user = await this.provisioning.provisionPersonaAndLegalIdentity(
          manager,
          {
            email: input.email,
            password: hashedPassword,
            passwordAuthenticationEnabled: true,
            firstName: input.firstName,
            lastName: input.lastName,
            accountStatus: AccountStatus.PENDING_VERIFICATION,
            emailVerifiedAt: null,
            personaType: input.personaType,
            acceptedTermsVersion: input.acceptedTermsVersion,
            acceptedPrivacyVersion: input.acceptedPrivacyVersion,
            acceptedAt,
            ipAddress: this.safeIp(metadata.ipAddress),
            userAgent: this.safeUserAgent(metadata.userAgent),
          },
        );

        if (!input.personaType) {
          const details = input.organization;
          if (!details) {
            throw new Error('Organization registration mapping is missing.');
          }
          const organization = await manager.save(
            Organization,
            manager.create(Organization, {
              organization_type: details.type,
              name: details.name,
              registration_number: details.registrationNumber,
              location: details.location,
              contact_email: details.contactEmail,
              contact_phone: details.contactPhone,
              verification_status: OrganizationVerificationStatus.PENDING,
              rejection_reason: null,
              is_active: true,
            }),
          );
          await manager.insert(OrganizationMembership, {
            organization_id: organization.id,
            user_id: user.id,
            role: OrganizationMembershipRole.OWNER,
            status: OrganizationMembershipStatus.ACTIVE,
            permission_overrides: [],
            joined_at: null,
          });
        }

        let challenge: {
          challengeId: string;
          resendAfterSeconds: number;
          expiresInSeconds: number;
        };
        try {
          challenge = await this.delivery.queueInTransaction(
            manager,
            user,
            AuthChallengePurpose.CONTACT_VERIFICATION,
          );
        } catch (error) {
          if (error instanceof HttpException) throw error;
          throw new AuthChallengeException(
            AuthChallengeErrorCode.DELIVERY_UNAVAILABLE,
            HttpStatus.SERVICE_UNAVAILABLE,
            30,
          );
        }
        await this.audit.recordInTransaction(manager, {
          event_type: AuthSecurityEventType.REGISTRATION,
          outcome: AuthSecurityEventOutcome.SUCCEEDED,
          subject_user_id: user.id,
        });
        if (retry) {
          await manager.query(
            `INSERT INTO registration_attempts
              (request_key_hash, request_fingerprint, user_id, challenge_id)
             VALUES ($1, $2, $3, $4)`,
            [retry.keyHash, retry.fingerprint, user.id, challenge.challengeId],
          );
        }
        return {
          message: 'Verification code queued',
          challenge_id: challenge.challengeId,
          delivery_target: maskRegistrationEmail(input.email),
          resend_after_seconds: challenge.resendAfterSeconds,
          expires_in_seconds: challenge.expiresInSeconds,
        };
      });
    } catch (error: unknown) {
      // 23505: a unique value is taken. 23503: the unverified account already
      // owns business records, so it cannot be replaced by a new sign-up.
      const duplicate = ['23505', '23503'].includes(
        (error as { code?: string })?.code ?? '',
      );
      await this.audit.recordAttempt({
        event_type: AuthSecurityEventType.REGISTRATION,
        outcome:
          duplicate ||
          (error instanceof HttpException && error.getStatus() < 500)
            ? AuthSecurityEventOutcome.DENIED
            : AuthSecurityEventOutcome.FAILED,
      });
      if (duplicate) {
        throw new ConflictException(sysMsg.REGISTRATION_ALREADY_EXISTS);
      }
      throw error;
    }
  }

  /**
   * Only a verified email is taken. A sign-up that was never verified is
   * removed, with the pending organization it created, so its owner can
   * register again from scratch.
   */
  private async releaseUnverifiedEmail(
    manager: EntityManager,
    email: string,
  ): Promise<void> {
    await manager.query(
      'SELECT pg_advisory_xact_lock(hashtextextended($1, 0))',
      [`registration-email:${email}`],
    );
    const matches: Array<{
      id: string;
      account_status: AccountStatus;
      email_verified_at: Date | null;
    }> = await manager.query(
      `SELECT id, account_status, email_verified_at
       FROM users
       WHERE lower(btrim(email)) = $1
       LIMIT 1
       FOR UPDATE`,
      [email],
    );
    if (!matches.length) return;
    const [existing] = matches;
    if (
      existing.account_status !== AccountStatus.PENDING_VERIFICATION ||
      existing.email_verified_at
    ) {
      throw new ConflictException(sysMsg.EMAIL_ALREADY_REGISTERED);
    }

    // Deleting the account also deletes its challenges, so keep the resend
    // cooldown here or repeated sign-ups could flood someone's inbox.
    const recent: Array<{ wait_seconds: number }> = await manager.query(
      `SELECT EXTRACT(EPOCH FROM issued_at + interval '60 seconds' - now())::float
         AS wait_seconds
       FROM auth_challenges
       WHERE subject_user_id = $1 AND purpose = $2
       ORDER BY issued_at DESC
       LIMIT 1`,
      [existing.id, AuthChallengePurpose.CONTACT_VERIFICATION],
    );
    if (recent.length && recent[0].wait_seconds > 0) {
      throw new AuthChallengeException(
        AuthChallengeErrorCode.COOLDOWN,
        HttpStatus.TOO_MANY_REQUESTS,
        recent[0].wait_seconds,
      );
    }

    await manager.query(
      `DELETE FROM organizations o
       USING organization_memberships m
       WHERE m.organization_id = o.id
         AND m.user_id = $1
         AND m.role = $2
         AND o.verification_status = $3
         AND NOT EXISTS (
           SELECT 1 FROM organization_memberships other
           WHERE other.organization_id = o.id AND other.user_id <> $1
         )`,
      [
        existing.id,
        OrganizationMembershipRole.OWNER,
        OrganizationVerificationStatus.PENDING,
      ],
    );
    await manager.query('DELETE FROM patient_profiles WHERE user_id = $1', [
      existing.id,
    ]);
    await manager.query('DELETE FROM users WHERE id = $1', [existing.id]);
  }

  private replay(
    previous: {
      request_fingerprint: string;
      email: string;
      account_status: AccountStatus;
      challenge_id: string | null;
      issued_at: Date | null;
      expires_at: Date | null;
    },
    expectedFingerprint: string,
  ): RegistrationPendingResponseDto {
    if (
      !this.matchesFingerprint(
        expectedFingerprint,
        previous.request_fingerprint,
      ) ||
      previous.account_status !== AccountStatus.PENDING_VERIFICATION ||
      !previous.challenge_id ||
      !previous.issued_at ||
      !previous.expires_at
    ) {
      throw new ConflictException('Registration retry is unavailable.');
    }
    const now = Date.now();
    return {
      message: 'Verification code queued',
      challenge_id: previous.challenge_id,
      delivery_target: maskRegistrationEmail(previous.email),
      resend_after_seconds: Math.max(
        0,
        Math.ceil(
          (new Date(previous.issued_at).getTime() + 60_000 - now) / 1000,
        ),
      ),
      expires_in_seconds: Math.max(
        1,
        Math.ceil((new Date(previous.expires_at).getTime() - now) / 1000),
      ),
    };
  }

  private registrationConfiguration(): IRegistrationConfiguration {
    const configuration = {
      terms: this.config.get<string>('registration.termsVersion') ?? '',
      privacy: this.config.get<string>('registration.privacyVersion') ?? '',
      idempotencyPepper:
        this.config.get<string>('registration.idempotencyPepper') ?? '',
    };
    if (
      !configuration.terms.trim() ||
      !configuration.privacy.trim() ||
      configuration.terms.trim().length > 50 ||
      configuration.privacy.trim().length > 50 ||
      Buffer.byteLength(configuration.idempotencyPepper, 'utf8') < 32
    ) {
      throw new Error(
        'Registration legal versions and a 32-byte idempotency pepper are required.',
      );
    }
    return configuration;
  }

  private prepareIdempotency(
    key: string,
    password: string,
    input: INormalizedRegistration,
    pepper: string,
  ): IRegistrationRetry {
    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        key,
      )
    ) {
      throw new BadRequestException(
        'Idempotency-Key must be a valid UUID version 4.',
      );
    }
    const digest = (label: string, value: string): string =>
      createHmac('sha256', pepper)
        .update(label, 'utf8')
        .update(':', 'ascii')
        .update(value, 'utf8')
        .digest('hex');
    return {
      keyHash: digest('ohealth:registration-key:v1', key.toLowerCase()),
      fingerprint: digest(
        'ohealth:registration-request:v1',
        JSON.stringify({ ...input, password: password.normalize('NFC') }),
      ),
    };
  }

  private matchesFingerprint(expected: string, actual: string): boolean {
    return (
      /^[a-f0-9]{64}$/.test(actual) &&
      timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(actual, 'hex'))
    );
  }

  private safeIp(value?: string): string | null {
    if (!value) return null;
    const normalized = value.startsWith('::ffff:') ? value.slice(7) : value;
    return isIP(normalized) ? normalized : null;
  }

  private safeUserAgent(value?: string): string | null {
    if (!value) return null;
    return value.replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 512) || null;
  }
}
