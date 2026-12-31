import { ConflictException, HttpStatus, Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';

import * as sysMsg from '../../../constants/system.messages';
import { LegalAcceptance } from '../../identity/entities/legal-acceptance.entity';
import { UserPersona } from '../../identity/entities/user-persona.entity';
import { LegalDocumentType } from '../../identity/enums/legal-document-type.enum';
import { UserPersonaType } from '../../identity/enums/user-persona-type.enum';
import { OrganizationMembershipRole } from '../../organization/enums/organization-membership-role.enum';
import { OrganizationVerificationStatus } from '../../organization/enums/organization-verification-status.enum';
import { PatientProfile } from '../../patient/entities/patient-profile.entity';
import { UserAccountStatusHistory } from '../../user/entities/user-account-status-history.entity';
import { User } from '../../user/entities/user.entity';
import { AccountStatus } from '../../user/enums/account-status.enum';
import { AuthChallengePurpose } from '../challenges/auth-challenge.entity';
import {
  AuthChallengeErrorCode,
  AuthChallengeException,
} from '../challenges/auth-challenge.error';

export interface IAccountProvisioningInput {
  email: string;
  password: string;
  passwordAuthenticationEnabled: boolean;
  firstName: string;
  lastName: string;
  image?: string | null;
  accountStatus: AccountStatus;
  emailVerifiedAt: Date | null;
  personaType: UserPersonaType | null;
  acceptedTermsVersion: string;
  acceptedPrivacyVersion: string;
  acceptedAt: Date;
  ipAddress?: string | null;
  userAgent?: string | null;
}

@Injectable()
export class AccountProvisioningService {
  async provisionPersonaAndLegalIdentity(
    manager: EntityManager,
    input: IAccountProvisioningInput,
  ): Promise<User> {
    const active = input.accountStatus === AccountStatus.ACTIVE;
    const user = await manager.save(
      User,
      manager.create(User, {
        email: input.email,
        password: input.password,
        password_authentication_enabled: input.passwordAuthenticationEnabled,
        first_name: input.firstName,
        last_name: input.lastName,
        image: input.image ?? null,
        account_status: input.accountStatus,
        email_verified_at: input.emailVerifiedAt,
        is_active: active,
        is_verified: input.emailVerifiedAt !== null,
      }),
    );
    await manager.insert(UserAccountStatusHistory, {
      user_id: user.id,
      previous_status: null,
      new_status: input.accountStatus,
      changed_by_user_id: null,
      reason: input.passwordAuthenticationEnabled
        ? 'password_registration'
        : 'google_registration',
    });

    if (input.personaType) {
      await manager.insert(UserPersona, {
        user_id: user.id,
        persona_type: input.personaType,
        is_active: true,
      });
      if (input.personaType === UserPersonaType.PATIENT) {
        await manager.insert(PatientProfile, { user_id: user.id });
      }
    }

    await manager.insert(LegalAcceptance, [
      {
        user_id: user.id,
        document_type: LegalDocumentType.TERMS_OF_SERVICE,
        document_version: input.acceptedTermsVersion,
        accepted_at: input.acceptedAt,
        ip_address: input.ipAddress ?? null,
        user_agent: input.userAgent ?? null,
      },
      {
        user_id: user.id,
        document_type: LegalDocumentType.PRIVACY_POLICY,
        document_version: input.acceptedPrivacyVersion,
        accepted_at: input.acceptedAt,
        ip_address: input.ipAddress ?? null,
        user_agent: input.userAgent ?? null,
      },
    ]);
    return user;
  }

  /** Makes sign-ups for the same email run one at a time. */
  async lockEmail(manager: EntityManager, email: string): Promise<void> {
    await manager.query(
      'SELECT pg_advisory_xact_lock(hashtextextended($1, 0))',
      [`registration-email:${email}`],
    );
  }

  /**
   * Only a verified email is taken. A sign-up that was never verified is
   * removed, with the pending organization it created, so its owner can
   * register again from scratch. Pass `sendsCode = false` when the new sign-up
   * emails no code, so there is no resend cooldown to keep.
   */
  async releaseUnverifiedEmail(
    manager: EntityManager,
    email: string,
    sendsCode = true,
  ): Promise<void> {
    await this.lockEmail(manager, email);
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
    if (sendsCode) {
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
}
