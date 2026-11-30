# Canonical auth and profile consumer handoff v1

Status: implementation contract for dashboard, patient web, and mobile.

This handoff packages the backend contract completed by issues #139, #193, and
#163. It covers canonical patient and healthcare-professional authentication and
the shared auth-connected basic profile/settings surface. The backend remains
the authority for identity, lifecycle, personas, memberships, capabilities,
professional verification, sessions, and private media ownership.

Professional onboarding and credential review, organization administration,
public discovery, booking, payments, clinical data, and consumer UI are outside
this handoff. Consumers must not use those domains to fill gaps in this contract.

## Pinned authority and integrity

| Item                                     | Pinned value                                                                 |
| ---------------------------------------- | ---------------------------------------------------------------------------- |
| Backend repository                       | `Maka-Integrated-Technology/Ohealth-be`                                      |
| Authoritative runtime/client base        | `eb9decd4f1d736872df8e6f8565cdd2832bab105`                                   |
| Canonical OpenAPI                        | `contracts/openapi.json`                                                     |
| OpenAPI SHA256                           | `7e56fd02b9a58b32aa8f60bc505c1b13950c552301c6af51b73b20b332b61231`           |
| Generated package                        | `@ohealth/api-client` version `0.1.0`, source at the pinned backend revision |
| Generated `client.ts` SHA256             | `e6693b8e6ac68a1846ac963fec1c76c40ea91e711b2310af49ab08672113ec03`           |
| Generated `schema.ts` SHA256             | `436d470a9fb6e067c17c5ff0e22f21753e9d60bbad54ca9c15160b0b702cf51d`           |
| Client core `client.ts` SHA256           | `5f447bee05198732561f65f21f33eefcd8554d0bb94504c9abc8e75b31a1caa7`           |
| Client core `types.ts` SHA256            | `18f4a91eae6e66ea00d7f488bcfef68209df98f73351b7ac265fe761ee0948d8`           |
| Client core `api-client-error.ts` SHA256 | `2a4ecc4e71d03718970bda94677f442432292346dcdefc75b538f739e9c3366f`           |
| Client public `index.ts` SHA256          | `8dfc0f505f96dcd1017765475064762fabaf7d540819c176fd4a4c1f039a4821`           |
| Package manifest SHA256                  | `2e3fb4c2e6822a950644cb5044adb68fd39c131b4e4cb9fc27c5c102d7810e51`           |

The documentation PR head is recorded in the PR body after the final commit. It
is deliberately separate from this file so the commit does not claim its own
hash.

Applicable architecture and executable evidence:

- [`01-architecture.md`](01-architecture.md)
- [`02-identity-and-access.md`](02-identity-and-access.md)
- [`03-domain-model.md`](03-domain-model.md)
- [`auth-challenge-continuation.md`](auth-challenge-continuation.md)
- [`google-oauth.md`](google-oauth.md)
- [`legacy-auth-retirement-139.md`](legacy-auth-retirement-139.md)
- [`auth-contract-matrix-193.md`](auth-contract-matrix-193.md)
- [`auth-operation-trace-163.md`](auth-operation-trace-163.md)

## Contract conventions

All paths below include the `/api` prefix. JSON successes use
`{ status_code, message, data }`. Errors use the global error envelope and may
add `error_code`, `retry_after_seconds`, field errors, and a generated
`request_id`. Consumer code branches on status, schema fields, and documented
codes. It never parses `message` or treats a request ID as identity state.

The generated method name is the OpenAPI `operationId`. The generated package
is framework neutral: consumers provide URL/query/body serialization, bearer
injection, cookie credentials, multipart handling, cancellation, retry, and
telemetry through `ApiTransport`. A non-2xx transport response becomes
`ApiClientError`; a transport should not throw for HTTP errors it expects the
client to preserve.

## Complete operation inventory

Schema names resolve through `components.schemas` in the pinned OpenAPI.
`Public` means no bearer session. `JWT` means a current server-validated bearer
session. `Browser` requires the exact Origin, the browser client header, and the
backend-managed refresh cookie where stated. Mobile session completion and
refresh use JSON refresh credentials.

### Registration, challenge, recovery, and mobile sessions

| Method and route                        | Generated method                          | Authority / allowed state                                          | Request → 2xx data                                                                                                                                                                  | Documented statuses          |
| --------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| `GET /api/auth/registration/bootstrap`  | `AuthController_getRegistrationBootstrap` | Public; any caller                                                 | none → `RegistrationBootstrapDto`                                                                                                                                                   | 200, 500                     |
| `POST /api/auth/signup`                 | `AuthController_signup`                   | Public; new normalized identity; one current legal intent          | `PatientSignupRequest \| ProfessionalSignupRequest \| HospitalSignupRequest \| LaboratorySignupRequest \| PharmacySignupRequest` → `RegistrationPendingResponseDtoData`; no session | 201, 400, 409, 500, 503      |
| `POST /api/auth/verify`                 | `AuthController_verifySignup`             | Public; pending verification challenge                             | `VerifySignupDto` → `VerifySignupResponseDtoData` mobile session                                                                                                                    | 200, 400, 500                |
| `POST /api/auth/verify/resend`          | `AuthController_resendVerification`       | Public; live contact challenge lineage                             | `ResendAuthChallengeDto` → `AuthChallengeContinuationDtoData`                                                                                                                       | 200, 400, 429, 500, 503      |
| `POST /api/auth/login`                  | `AuthController_login`                    | Public; usable password authenticator; response is account neutral | `LoginDto` → `LoginChallengeResponseDtoData`; no session                                                                                                                            | 200, 400, 401, 429, 500, 503 |
| `POST /api/auth/login/verify`           | `AuthController_verifyLogin`              | Public; live login challenge                                       | `VerifyAuthChallengeDto` → `LoginResponseDtoData \| MfaChallengeResponseDtoData`                                                                                                    | 200, 400, 500                |
| `POST /api/auth/login/resend`           | `AuthController_resendLogin`              | Public; live login challenge lineage                               | `ResendAuthChallengeDto` → `LoginChallengeResponseDtoData`                                                                                                                          | 200, 400, 429, 500, 503      |
| `POST /api/auth/login/mfa/verify`       | `AuthController_verifyMfaLogin`           | Public; live MFA login challenge                                   | `VerifyMfaLoginDto` with TOTP or recovery code → `LoginResponseDtoData` mobile session                                                                                              | 200, 400, 500                |
| `POST /api/auth/forgot-password`        | `AuthController_forgotPassword`           | Public; account neutral for known and unknown identities           | `ForgotPasswordDto` → empty data; handle is delivered out of band                                                                                                                   | 202, 400, 429, 500, 503      |
| `POST /api/auth/forgot-password/resend` | `AuthController_resendRecovery`           | Public; live recovery challenge lineage                            | `ResendAuthChallengeDto` → `AuthChallengeContinuationDtoData`                                                                                                                       | 200, 400, 429, 500, 503      |
| `POST /api/auth/reset-password`         | `AuthController_resetPassword`            | Public; live recovery challenge; all old sessions are revoked      | `ResetPasswordDto` → empty data                                                                                                                                                     | 201, 400, 500                |
| `POST /api/auth/refresh`                | `AuthController_refreshToken`             | Public mobile JSON boundary; current opaque refresh credential     | `RefreshTokenDto` → `RefreshTokenResponseDtoData` with rotated credentials and context                                                                                              | 200, 400, 401, 500           |
| `POST /api/auth/logout`                 | `AuthController_logout`                   | JWT; current owned session                                         | `LogoutDto` → empty data                                                                                                                                                            | 200, 400, 401, 500           |
| `GET /api/auth/sessions`                | `AuthController_listSessions`             | JWT; active account                                                | none → `SessionMetadataDto[]`                                                                                                                                                       | 200, 401, 500                |
| `POST /api/auth/sessions/revoke`        | `AuthController_revokeSession`            | JWT; named session must be owned by caller                         | `RevokeOwnedSessionDto` → empty data                                                                                                                                                | 200, 400, 401, 500           |
| `POST /api/auth/sessions/revoke-all`    | `AuthController_revokeAllSessions`        | JWT; active account; includes current session                      | none → empty data                                                                                                                                                                   | 200, 401, 500                |

### Browser session adapter

Every row requires `X-OHealth-Client: browser`; the user agent supplies the
exact allowlisted `Origin`. Requests with bodies are JSON. Refresh and logout
use `credentials: include`, accept no credential in body/query/bearer, and use
the HttpOnly cookie security scheme.

| Method and route                               | Generated method                          | Allowed state                    | Request → 2xx data                                                                                                      | Documented statuses                              |
| ---------------------------------------------- | ----------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `POST /api/auth/browser/verify`                | `BrowserSessionController_verifySignup`   | Pending contact challenge        | `VerifySignupDto` → `BrowserSessionResponseDtoData`; refresh only in cookie                                             | 200, 400, 403, 415, 500, 503                     |
| `POST /api/auth/browser/login/verify`          | `BrowserSessionController_verifyLogin`    | Live login challenge             | `VerifyAuthChallengeDto` → `BrowserSessionResponseDtoData \| MfaChallengeResponseDtoData`                               | 200, 400, 403, 415, 500, 503                     |
| `POST /api/auth/browser/login/mfa/verify`      | `BrowserSessionController_verifyMfaLogin` | Live MFA login challenge         | `VerifyMfaLoginDto` → `BrowserSessionResponseDtoData`                                                                   | 200, 400, 403, 415, 500, 503                     |
| `POST /api/auth/browser/oauth/google/complete` | `BrowserSessionController_completeGoogle` | Live web-bound OAuth transaction | `CompleteGoogleOAuthDto` → browser session, link result, MFA continuation, or `OAuthContactVerificationResponseDtoData` | 200, 202, 400, 401, 403, 409, 415, 429, 500, 503 |
| `POST /api/auth/browser/refresh`               | `BrowserSessionController_refresh`        | Current refresh cookie/session   | no body → `BrowserSessionResponseDtoData`; rotated cookie                                                               | 200, 400, 401, 403, 415, 500, 503                |
| `POST /api/auth/browser/logout`                | `BrowserSessionController_logout`         | Current refresh cookie/session   | no body → empty data; cookie cleared                                                                                    | 200, 400, 401, 403, 415, 500, 503                |

### Google OAuth and MFA management

| Method and route                                | Generated method                     | Authority / allowed state                                                   | Request → 2xx data                                                                                                                                            | Documented statuses                    |
| ----------------------------------------------- | ------------------------------------ | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `POST /api/auth/oauth/google/transactions`      | `OAuthController_start`              | Public; sign-in, or patient/professional signup with current legal versions | `GoogleSignInTransactionRequest \| GooglePatientSignupTransactionRequest \| GoogleProfessionalSignupTransactionRequest` → `GoogleOAuthTransactionResponseDto` | 201, 400, 401, 409, 422, 429, 500, 503 |
| `POST /api/auth/oauth/google/complete`          | `OAuthController_complete`           | Public; live mobile-bound transaction                                       | `CompleteGoogleOAuthDto` → mobile session, MFA continuation, or contact continuation                                                                          | 200, 202, 400, 401, 409, 429, 500, 503 |
| `POST /api/auth/oauth/google/link/transactions` | `OAuthController_startLink`          | JWT; active account and recent session                                      | `StartGoogleLinkDto` → `GoogleOAuthTransactionResponseDto`                                                                                                    | 201, 400, 401, 500, 503                |
| `DELETE /api/auth/oauth/google/link`            | `OAuthController_unlink`             | JWT; recent session and another usable authenticator                        | none → empty data; sessions revoked                                                                                                                           | 200, 401, 409, 500                     |
| `POST /api/auth/2fa/enable`                     | `TwoFactorAuthController_enable2fa`  | JWT; password proof; active factor replacement also needs current TOTP      | `FirstMfaEnrollmentRequest \| MfaReenrollmentRequest` → `EnableTwoFactorAuthDataDto`                                                                          | 200, 400, 401, 500                     |
| `POST /api/auth/2fa/confirm`                    | `TwoFactorAuthController_confirm`    | JWT; pending enrollment and valid TOTP                                      | `ConfirmMfaDto` → `MfaRecoveryCodesResponseDtoData`, shown once; sessions revoked                                                                             | 200, 400, 401, 500                     |
| `POST /api/auth/2fa/recovery-codes/regenerate`  | `TwoFactorAuthController_regenerate` | JWT; password plus current TOTP                                             | `ChangeMfaDto` → new `MfaRecoveryCodesResponseDtoData`, shown once                                                                                            | 200, 400, 401, 500                     |
| `POST /api/auth/2fa/disable`                    | `TwoFactorAuthController_disable`    | JWT; password plus current TOTP                                             | `ChangeMfaDto` → empty data; sessions revoked                                                                                                                 | 200, 400, 401, 403, 500                |

### Context, basic profile, and settings

`AuthMeResponseDto` contains `account_context` and the patient-only `address`.
The context carries account, profile, active personas, professional state,
memberships, capabilities, and session metadata. Consumers use capability and
resource checks for actions; persona state only selects applicable experience.

| Method and route                          | Generated method                           | Authority / allowed state                                                                  | Request → 2xx data                                                                     | Documented statuses               |
| ----------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- | --------------------------------- |
| `GET /api/auth/me`                        | `AuthController_getProfile`                | JWT; current admitted account/session                                                      | none → `AuthMeResponseDto`                                                             | 200, 401, 500                     |
| `PATCH /api/auth/me`                      | `AuthController_updateProfile`             | JWT; owner with active patient persona                                                     | `UpdatePatientPersonalProfileDto` → `AuthMeResponseDto`                                | 200, 400, 401, 500                |
| `PATCH /api/auth/me/professional-profile` | `AuthController_updateProfessionalProfile` | JWT; owner with active professional persona, including limited pending/rejected state      | `UpdateProfessionalPersonalProfileDto` → `AuthMeResponseDto`                           | 200, 400, 401, 403, 500           |
| `POST /api/auth/me/profile-photo`         | `ProfilePhotoController_upload`            | JWT; owner with active patient or professional persona                                     | multipart `file` → `ProfilePhotoResponseDto`; replacement remains private              | 200, 400, 401, 403, 409, 413, 500 |
| `GET /api/auth/me/profile-photo`          | `ProfilePhotoController_get`               | JWT; owner with active patient or professional persona                                     | none → `ProfilePhotoDownloadDto` with short-lived private download information         | 200, 401, 403, 404, 500           |
| `DELETE /api/auth/me/profile-photo`       | `ProfilePhotoController_remove`            | JWT; owner with active patient or professional persona                                     | none → `ProfilePhotoRemovalDto`; cleanup may be pending                                | 202, 401, 403, 500                |
| `POST /api/auth/me/email-change/request`  | `EmailChangeController_begin`              | JWT; active patient/professional; password or recent OAuth session, plus TOTP when enabled | one of four password/recent-OAuth and MFA request variants → `EmailChangeChallengeDto` | 200, 400, 401, 403, 429, 500, 503 |
| `POST /api/auth/me/email-change/resend`   | `EmailChangeController_resend`             | JWT; live candidate-email challenge                                                        | `EmailChangeHandleDto` → `EmailChangeChallengeDto`                                     | 200, 400, 401, 403, 429, 500, 503 |
| `POST /api/auth/me/email-change/confirm`  | `EmailChangeController_confirm`            | JWT; candidate-email proof                                                                 | `ConfirmEmailChangeDto` → `EmailChangeCommittedDto`; all sessions revoked              | 200, 400, 401, 403, 429, 500      |
| `POST /api/auth/change-password`          | `AuthController_changePassword`            | JWT; active patient/professional with current password                                     | `ChangePasswordDto` → `ChangePasswordResponseDtoData`; all sessions revoked            | 200, 400, 401, 409, 500           |

## Consumer state machines

### Registration and account lifecycle

```text
bootstrap -> submit one intent + current legal versions
          -> pending_verification + contact challenge (no session)
challenge -> verify -> active + session
          -> resend -> replacement handle; old handle superseded
          -> invalid/expired/exhausted -> remain signed out; restart as allowed

active -> suspended | deactivated   (server-controlled administrative state)
suspended/deactivated -> deny login, refresh, and protected requests
```

Clients must not activate accounts, manufacture verification state, or infer
that a successful signup created a session. `pending_verification`, `active`,
`suspended`, and `deactivated` are server state. Contact verification is the
only public transition from pending to active.

### Challenge continuation and resend

```text
current(handle, code) -> resend allowed -> current(replacement handle, new code)
old handle after lost response -> authoritative replacement returned
old handle after replacement -> AUTH_CHALLENGE_SUPERSEDED
current -> verified/consumed | expired | attempts_exhausted
lineage -> at most five replacements and at most 30 minutes
```

Persist a challenge ID only for its active flow. A route selects the purpose;
the client never sends a purpose. Replace the local handle with every successful
continuation response. A recovery entry request deliberately returns no handle.

### Credential, Google, and MFA sign-in

```text
password accepted -> login-code challenge -> verified
                                      -> no active MFA -> session
                                      -> active MFA -> MFA challenge -> session

Google transaction(start, bound consumer/operation/audience/nonce)
  -> provider proof completion
  -> sign-in session | MFA challenge | signup contact challenge | link result
  -> consumed; replay refused
```

Google identities resolve by issuer and subject. Email never silently links an
identity. Web transactions complete only at the browser endpoint; mobile
transactions complete only at the JSON credential endpoint. Recovery codes are
single use. Enrollment confirmation, factor replacement, recovery-code
regeneration, and disablement revoke sessions as documented.

### Professional limited and approved access

| Canonical context                                         | Consumer behavior                                                                                                                                                                   |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No active professional persona                            | Do not show professional profile mutation as applicable. Never create a persona locally.                                                                                            |
| Active professional; verification `pending` or `rejected` | Basic professional profile/settings remain available. Treat professional operational capabilities as unavailable. Link onboarding/verification work only through its owning domain. |
| Active professional; verification `verified`              | Render only actions allowed by returned capabilities. Verification alone does not create organization or platform authority.                                                        |
| Account suspended/deactivated or session invalid          | Clear local authenticated state after the authoritative refusal. Do not fall back to a legacy role.                                                                                 |

### Refresh rotation, replay, logout, and revocation

```text
current refresh credential -> refresh -> new access + replacement refresh
old credential after rotation -> reuse detected -> entire token family revoked
malformed credential -> 400 refusal
expired/revoked/account-denied credential -> 401 refusal
logout/revoke/password change/email change/MFA identity change -> affected sessions revoked
```

Only one refresh operation may own rotation at a time. Waiting requests reuse
that result. A consumer commits the replacement refresh credential atomically.
For browser sessions the user agent commits `Set-Cookie`; for mobile the app
replaces secure storage only after a successful response. A definitive 400/401
refresh refusal clears access state and the locally held refresh credential.

A refresh that is definitely not dispatched may be retried with the current
credential. Once dispatch begins, any outcome not explicitly proven to be a
pre-rotation refusal is unsafe to retry with that credential. This includes a
missing response and a 5xx response: the backend may commit rotation before a
later operation or response construction fails. Never automatically replay the
old credential after such an outcome because reuse detection revokes the entire
family. Clear authenticated state and require a fresh sign-in. On mobile, if a
successful response arrives but replacement persistence fails, delete the stale
stored credential and require a fresh sign-in without sending another refresh.
This contract has no idempotent recovery mechanism for these failures.

### Profile, settings, and private photo replacement

- Read `GET /auth/me` after session creation/restoration and after a successful
  profile mutation. Replace cached context with the returned context.
- Patient and professional mutations are owner-only and cannot grant a persona,
  approval, membership, visibility, or capability.
- Photo upload replaces the current private object through the backend boundary.
  Consumers display only the returned short-lived download information and
  never persist it as a public URL. A 202 removal may report pending cleanup.
- Password change and confirmed email change end every session, including the
  caller. Clear client state and require a fresh sign-in.

## Browser transport rules

- Keep access tokens in memory. Never place access or refresh credentials in
  `localStorage`, `sessionStorage`, IndexedDB, JavaScript-readable cookies,
  URLs, analytics, logs, or error reports.
- Send browser session operations with `credentials: "include"` and
  `X-OHealth-Client: browser`. JavaScript does not set `Origin`; the user agent
  supplies it and the generated core strips caller-provided Origin headers.
- Production/staging refresh custody is the host-only
  `__Host-ohealth_refresh` cookie with `Secure`, `HttpOnly`, `SameSite=Strict`,
  `Path=/`, and no `Domain`. Its value never appears in JSON.
- Treat 403 on browser session operations as an Origin/client-boundary refusal.
  Do not retry from an unapproved origin or weaken credentials/CORS policy.
- Treat 415 as a request-shape/media-type defect. Browser session-operation
  bodies, when allowed, are JSON; profile-photo upload is the documented
  multipart exception and must use `FormData` with a runtime-generated boundary.
  Browser refresh/logout contain no bearer, refresh body, or query value.
- Restore after reload with one credentialed browser refresh. On success store
  the new access token in memory and fetch `/auth/me`. On definitive refusal,
  clear state and route to the signed-out experience.
- A failure known to occur before dispatch may retry. After dispatch, a 5xx or
  missing response is not proven to precede rotation. Do not repeat browser
  refresh: clear access/context, best-effort browser logout to clear any
  committed cookie, and require a fresh sign-in. Whether rotation or
  `Set-Cookie` committed is not observable safely enough to replay the old
  cookie.

These rules provide the CSRF boundary for refresh custody: an exact allowlisted
Origin, strict host-only cookie, client header, credential-free request shape,
and server validation are all required. A client must not add its own readable
refresh-cookie fallback.

## Mobile transport rules

- Receive and send `refresh_token` only through the mobile JSON routes. Store it
  in operating-system secure storage with device-appropriate accessibility.
- Keep the access token in memory and add it as a bearer token to JWT routes.
- Serialize refresh and atomically replace secure storage after success. Retry
  only a failure known to occur before network dispatch.
- Persist a nonsecret refresh-in-flight marker before dispatch and clear it only
  after the replacement credential is durable. If startup finds the marker,
  treat the prior outcome as ambiguous, delete the stored credential, and
  require sign-in without refreshing.
- Treat a 5xx or missing response after dispatch as potentially post-rotation.
  Do not replay the stored credential; clear local auth and require a fresh
  sign-in because rotation may already have committed.
- If replacement secure-storage persistence fails after a successful response,
  delete the stale stored credential, clear local auth, and require a fresh
  sign-in without another refresh attempt.
- On malformed/replayed/expired/revoked refresh refusal, delete secure storage,
  in-memory credentials, cached account context, and authenticated navigation
  state. Server reuse detection revokes the whole family.
- Logout/revoke on the server before local cleanup when a credential is usable.
  Always finish local cleanup, including after an authoritative refusal.
- Use a verified Universal Link/App Link for recovery. It carries only
  `challenge_id`; no code, refresh credential, or identity appears in the URL.
- Never place credentials in AsyncStorage, Redux persistence, route parameters,
  logs, analytics, crash reports, screenshots, or clipboard state.

## Machine-readable error routing

This JSON is a consumer routing catalogue. It groups stable codes by action;
the OpenAPI remains authoritative for which codes and statuses an operation may
return.

```json
{
  "restart_challenge": [
    "AUTH_CHALLENGE_INVALID",
    "AUTH_CHALLENGE_EXPIRED",
    "AUTH_CHALLENGE_CONSUMED",
    "AUTH_CHALLENGE_ATTEMPTS_EXHAUSTED"
  ],
  "replace_challenge_handle": ["AUTH_CHALLENGE_SUPERSEDED"],
  "keep_handle_and_retry_code": ["AUTH_CHALLENGE_CODE_INVALID"],
  "wait_retry_after": [
    "AUTH_CHALLENGE_COOLDOWN",
    "AUTH_RATE_LIMITED",
    "AUTH_CHALLENGE_DELIVERY_UNAVAILABLE",
    "AUTH_SERVICE_TEMPORARILY_UNAVAILABLE"
  ],
  "restart_oauth": [
    "OAUTH_TRANSACTION_INVALID",
    "OAUTH_TRANSACTION_EXPIRED",
    "OAUTH_TRANSACTION_REPLAYED",
    "OAUTH_TOKEN_INVALID",
    "OAUTH_TRANSACTION_REQUIRED"
  ],
  "choose_oauth_signup": ["OAUTH_SIGNUP_REQUIRED"],
  "explicit_account_link": ["OAUTH_ACCOUNT_LINK_REQUIRED"],
  "oauth_conflict_support": ["OAUTH_IDENTITY_CONFLICT"],
  "refresh_bootstrap_then_retry_signup": ["OAUTH_LEGAL_VERSION_STALE"],
  "continue_contact_verification": ["OAUTH_CONTACT_VERIFICATION_REQUIRED"],
  "use_supported_patient_or_professional_intent": [
    "OAUTH_INTENT_NOT_SUPPORTED"
  ],
  "reauthenticate": [
    "OAUTH_RECENT_AUTH_REQUIRED",
    "EMAIL_CHANGE_REAUTHENTICATION_REQUIRED"
  ],
  "require_current_mfa": ["EMAIL_CHANGE_MFA_REQUIRED"],
  "preserve_last_authenticator": ["OAUTH_LAST_AUTHENTICATOR"],
  "safe_oauth_failure": ["OAUTH_AUTHENTICATION_FAILED"],
  "oauth_unavailable": ["OAUTH_DISABLED"],
  "password_correction": ["PASSWORD_CURRENT_INVALID", "PASSWORD_REUSED"],
  "signed_out_password_change": ["PASSWORD_CHANGE_SESSION_INVALID"]
}
```

| Status | Consumer rule                                                                                                                                               |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 400    | Correct generated request/validation fields. For refresh, clear credentials after a definitive malformed refusal. For challenges, use `error_code`.         |
| 401    | Public credential/OAuth failures remain enumeration-safe. On a protected or refresh operation, clear or reauthenticate according to the operation and code. |
| 403    | Show a safe denied state. Browser auth means Origin/client refusal; protected profile means capability/persona refusal. Never guess another role.           |
| 404    | Missing owned private photo is an empty state. Do not generalize it to identity absence.                                                                    |
| 409    | Resolve the documented conflict; never retry blindly or silently link identities.                                                                           |
| 413    | Reject the selected photo locally with safe size guidance.                                                                                                  |
| 415    | Fix browser body/media type. Do not weaken the server boundary.                                                                                             |
| 422    | The requested OAuth signup intent is unsupported.                                                                                                           |
| 429    | Honor integer `Retry-After`/`retry_after_seconds`, disable duplicate submission, and keep safe continuation state.                                          |
| 500    | Show a generic failure with `request_id`; do not expose response internals.                                                                                 |
| 503    | Honor retry metadata where present and retain only nonsecret continuation state.                                                                            |

Unknown codes fail closed into a generic operation-specific error. Consumers
must not reveal whether an account exists, select navigation from English text,
derive authorization from HTTP success alone, or treat local cached state as
proof of current admission.

## Retired surfaces: remove, do not emulate

| Retired route, field, or assumption                                               | Canonical replacement                                                                                  |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `PATCH /auth/users/{user_id}/activate`                                            | Purpose-bound `POST /auth/verify`; retired route returns 404.                                          |
| `POST /auth/google-login` and direct ID-token login                               | Start and complete a nonce-bound Google transaction on the consumer-specific completion route.         |
| `POST /pharmacies/register` parallel provisioning                                 | Intent-based `POST /auth/signup`; outside this handoff's patient/professional consumer scope.          |
| Public signup `role`, organization type guesses, or generic `organization` intent | Closed `intent` union from registration bootstrap; organization details only on organization variants. |
| Top-level `role`/role arrays and client role checks                               | `account_context.personas`, memberships, capabilities, account state, and resource authority.          |
| `routing_target`, `access_level`, and top-level `verification_status`             | Consumer-owned navigation from canonical context; professional state is nested in context.             |
| Flat legacy `/auth/me` identity/profile duplicates                                | `AuthMeResponseDto.account_context.account.profile` plus explicit patient `address`.                   |
| Raw verification codes/reset tokens in durable client or server fields            | Opaque challenge ID plus purpose-bound one-time proof.                                                 |
| Resend by email or client-supplied purpose                                        | Challenge-bound route with `challenge_id`; the route fixes purpose.                                    |
| Session issuance immediately after signup or password acceptance                  | Contact/login challenge completion, then MFA when required.                                            |
| Reusing access JWTs as refresh tokens or long-lived bearer storage                | Short-lived in-memory access token plus rotating opaque refresh custody.                               |
| Browser JSON refresh credentials or JavaScript-readable refresh cookie            | Browser adapter with backend-managed HttpOnly cookie.                                                  |
| Mobile cookie assumptions                                                         | Mobile JSON refresh credential in operating-system secure storage.                                     |
| Google linking by matching email                                                  | Explicit authenticated link transaction using immutable issuer/subject identity.                       |
| Persona, membership, role, or cached JWT claims as authorization                  | Current server-derived capabilities and resource checks on every protected request.                    |
| Compatibility 410/legacy response presenters                                      | No compatibility route or response; use the generated canonical types.                                 |

Rollback-only database remnants are not public contract. `users.role`, old
proof columns, `google_id`, legacy mirrors, and the old pharmacy table cannot be
read or written by consumers and must not influence a migration.

## Approved no-registry consumption

Private registry publication is not part of this phase. Each consumer migration
uses this reproducible process without private credentials:

1. Fetch or vendor the exact backend revision
   `eb9decd4f1d736872df8e6f8565cdd2832bab105` through normal GitHub repository
   access. Do not download an unpinned moving branch archive.
2. Verify `contracts/openapi.json` and the generated/core source hashes against
   the table above with `sha256sum`.
3. Run the backend-owned deterministic checks:

   ```bash
   npm ci --ignore-scripts
   npm run contract:check
   npm run contract:validate
   npm run api-client:check
   npm run api-client:test
   ```

4. Copy/vendor `packages/api-client` or build it from the pinned checkout with
   `npm run api-client:build`. Preserve its license, package manifest, generated
   headers, core adapters, and types. Do not hand-edit generated files.
5. Record the backend revision, all verified hashes, consumption path, and
   consumer lockfile revision in the consumer PR. Add a CI drift check that
   regenerates or compares against the pinned contract and fails closed.
6. Upgrade only through a reviewed consumer PR that records the next backend
   revision and hashes. A generated diff is an API review input, not an
   automatic upgrade.

`npm ci --ignore-scripts` is intentional for initial verification. Review the
lockfile and lifecycle scripts before allowing any dependency scripts in a
consumer environment.

## Sanitized generated-client examples

These examples contain synthetic values and no credentials, personal data, or
environment-specific production URL.

### Node/server

```ts
import {
  createApiClient,
  type ApiTransport,
} from './vendor/ohealth-api-client/dist/index.js';

const transport: ApiTransport = async (request) => {
  if (request.body !== undefined && request.mediaType !== 'application/json') {
    throw new TypeError(
      `Unsupported server transport media type: ${request.mediaType}`,
    );
  }
  const response = await fetch(request.url, {
    method: request.method,
    headers: {
      ...request.headers,
      ...(request.body === undefined
        ? {}
        : { 'Content-Type': request.mediaType ?? 'application/json' }),
    },
    body: request.body === undefined ? undefined : JSON.stringify(request.body),
  });
  return {
    status: response.status,
    data: await response.json(),
    headers: Object.fromEntries(response.headers),
  };
};

const publicClient = createApiClient({
  baseUrl: process.env.OHEALTH_API_URL ?? 'http://127.0.0.1:3000',
  transport,
});

const bootstrap = await publicClient.AuthController_getRegistrationBootstrap();
console.log(bootstrap.data.intents);
```

Server code must not forward a browser refresh cookie or accept a client role
as authority. Inject a bearer access token only for a specific authenticated
request boundary.

### Browser

```ts
import {
  createApiClient,
  PathsApiAuthBrowserLoginMfaVerifyPostParametersHeaderXOHealthClient,
  type ApiTransport,
  type ProfilePhotoController_uploadRequest,
} from './vendor/ohealth-api-client/dist/index.js';

let accessToken: string | undefined;
const transport: ApiTransport = async (request) => {
  const headers = new Headers(request.headers);
  let body: BodyInit | undefined;
  if (request.body !== undefined) {
    if (request.mediaType === 'application/json') {
      headers.set('Content-Type', 'application/json');
      body = JSON.stringify(request.body);
    } else if (request.mediaType === 'multipart/form-data') {
      const file = (request.body as { file?: unknown }).file;
      if (!(file instanceof Blob)) {
        throw new TypeError('Profile photo must be a browser File or Blob');
      }
      const form = new FormData();
      form.append(
        'file',
        file,
        file instanceof File ? file.name : 'profile-photo',
      );
      body = form;
      // Do not set Content-Type: fetch supplies the multipart boundary.
    } else {
      throw new TypeError(
        `Unsupported browser media type: ${request.mediaType}`,
      );
    }
  }
  const response = await fetch(request.url, {
    method: request.method,
    credentials: 'include',
    headers,
    body,
  });
  return { status: response.status, data: await response.json() };
};

const client = createApiClient({
  baseUrl: 'https://api.example.test',
  transport,
  getHeaders: () =>
    accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
});
const headerParameters = {
  'X-OHealth-Client':
    PathsApiAuthBrowserLoginMfaVerifyPostParametersHeaderXOHealthClient.browser,
};

const refreshed = await client.BrowserSessionController_refresh({
  headerParameters,
});
accessToken = refreshed.data.access_token;
const me = await client.AuthController_getProfile();

type BrowserPhotoBody = ProfilePhotoController_uploadRequest['body'];
async function uploadProfilePhoto(file: File) {
  // OpenAPI `string/binary` becomes a platform binary at this one transport boundary.
  const body = { file } as unknown as BrowserPhotoBody;
  return client.ProfilePhotoController_upload({ body });
}
```

The code does not set `Origin` and cannot read the refresh cookie. Production
code serializes concurrent refresh calls. It clears authenticated state after a
definitive refusal or an ambiguous dispatched request and never automatically
replays the old cookie. The narrow photo assertion adapts the generated binary
field to `File`/`Blob`; media type, field name, and response types remain pinned.

### React Native / Expo

```ts
import * as SecureStore from 'expo-secure-store';
import {
  ApiClientError,
  createApiClient,
  type ApiTransport,
  type ProfilePhotoController_uploadRequest,
} from './vendor/ohealth-api-client/dist/index.js';

const refreshKey = 'ohealth.refresh.v1';
const refreshInFlightKey = 'ohealth.refresh-in-flight.v1';
let accessToken: string | undefined;
type NativePhoto = {
  uri: string;
  name: string;
  type: 'image/jpeg' | 'image/png' | 'image/webp';
};
const isNativePhoto = (value: unknown): value is NativePhoto =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as NativePhoto).uri === 'string' &&
  typeof (value as NativePhoto).name === 'string' &&
  ['image/jpeg', 'image/png', 'image/webp'].includes(
    (value as NativePhoto).type,
  );

const transport: ApiTransport = async (request) => {
  const headers = new Headers(request.headers);
  let body: BodyInit | undefined;
  if (request.body !== undefined) {
    if (request.mediaType === 'application/json') {
      headers.set('Content-Type', 'application/json');
      body = JSON.stringify(request.body);
    } else if (request.mediaType === 'multipart/form-data') {
      const file = (request.body as { file?: unknown }).file;
      if (!isNativePhoto(file)) {
        throw new TypeError(
          'Profile photo must be a supported native file object',
        );
      }
      const form = new FormData();
      form.append('file', file as never);
      body = form;
      // Do not set Content-Type: React Native supplies the multipart boundary.
    } else {
      throw new TypeError(
        `Unsupported mobile media type: ${request.mediaType}`,
      );
    }
  }
  const response = await fetch(request.url, {
    method: request.method,
    headers,
    body,
  });
  return { status: response.status, data: await response.json() };
};
const client = createApiClient({
  baseUrl: 'https://api.example.test',
  transport,
  getHeaders: () =>
    accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
});

async function clearLocalSession() {
  accessToken = undefined;
  try {
    await SecureStore.deleteItemAsync(refreshKey);
    await SecureStore.deleteItemAsync(refreshInFlightKey);
  } catch {
    // Leave the marker in place when credential deletion is not confirmed.
  }
}

async function rotateSession() {
  if (await SecureStore.getItemAsync(refreshInFlightKey)) {
    await clearLocalSession();
    return false;
  }
  const refresh_token = await SecureStore.getItemAsync(refreshKey);
  if (!refresh_token) return false;

  // This write occurs before dispatch. If it fails, no refresh request is sent.
  await SecureStore.setItemAsync(refreshInFlightKey, '1');
  try {
    const response = await client.AuthController_refreshToken({
      body: { refresh_token },
    });
    await SecureStore.setItemAsync(refreshKey, response.data.refresh_token);
    await SecureStore.deleteItemAsync(refreshInFlightKey);
    accessToken = response.data.access_token;
    return true;
  } catch (error) {
    // Dispatch has occurred. A 5xx can follow committed rotation, a transport
    // result can be ambiguous, and persistence failure leaves the old
    // credential stale. Clear every such outcome before propagating it.
    await clearLocalSession();
    if (
      error instanceof ApiClientError &&
      (error.status === 400 || error.status === 401)
    ) {
      return false;
    }
    throw error;
  }
}

type MobilePhotoBody = ProfilePhotoController_uploadRequest['body'];
async function uploadProfilePhoto(file: NativePhoto) {
  const body = { file } as unknown as MobilePhotoBody;
  return client.ProfilePhotoController_upload({ body });
}
```

Call `rotateSession` through one application-wide single-flight owner. Only a
failure proven to occur before dispatch can reuse the current credential. A
5xx or transport error after dispatch, or replacement-persistence failure,
clears local auth and requires fresh sign-in. The nonsecret in-flight marker
also prevents a crash or restart from replaying a possibly consumed credential.
The narrow photo assertion adapts OpenAPI's binary field to React Native's
`{ uri, name, type }` FormData value without changing the generated request,
media type, field name, or response contract.

## Consumer migration issues

| Consumer    | Migration issue                                                                                       | Required repository evidence before #114                                                                                                                         |
| ----------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard   | [`ohealth-dashboard#97`](https://github.com/Maka-Integrated-Technology/ohealth-dashboard/issues/97)   | Named auth/profile modules, generated-client pin and drift check, HttpOnly browser custody, browser flow tests, supply-chain evidence; reconciles #74, #77, #78. |
| Patient web | [`ohealth-web-clean#79`](https://github.com/Maka-Integrated-Technology/ohealth-web-clean/issues/79)   | Concrete app routes, generated-client pin and drift check, browser state restoration, patient profile/settings tests, clean-base malware evidence.               |
| Mobile      | [`OHealthPlus-mobile#67`](https://github.com/Maka-Integrated-Technology/OHealthPlus-mobile/issues/67) | Named Expo screens/modules, generated-client pin and drift check, secure-store rotation/cleanup tests, device evidence; reconciles #48.                          |

Each consumer PR must link its issue, backend #199 and #72, and record its exact
contract hashes. Consumer merges do not themselves satisfy #114; coordinated
staging validation occurs only after all applicable migrations land.

## Consumer acceptance checklist

- [ ] The consumer pins the backend revision, OpenAPI SHA256, generated source
      hashes, package version, and its own lockfile revision.
- [ ] Generated operation methods and types replace manual route/shape
      assumptions for every implemented flow.
- [ ] Registration bootstrap, legal versions, intent, challenge continuation,
      resend replacement, recovery, password/Google sign-in, and MFA branches work.
- [ ] Browser refresh custody or mobile secure storage exactly matches the
      transport rules above, including rotation concurrency and refusal cleanup.
- [ ] Account context is restored and authorization/navigation never trusts a
      client role, message, routing hint, or stale token claim.
- [ ] Active patient, limited professional, approved professional, suspended,
      deactivated, missing-persona, cross-context, and session-revoked states have
      safe tests where applicable to that consumer.
- [ ] Password/email change, session revocation, logout, and MFA identity changes
      clear affected client state and require fresh authentication.
- [ ] Basic profile updates and private photo replacement/removal remain
      owner-only and do not broaden into clinical or onboarding domains.
- [ ] Stable error/status routing covers cooldown, retry, superseded/expired
      challenges, OAuth conflicts, browser Origin refusal, refresh replay/refusal,
      and unknown-code fail-closed behavior without account enumeration.
- [ ] No real secret, token, code, identity, private photo, or environment URL
      appears in source, fixtures, logs, analytics, screenshots, or PR evidence.
- [ ] Contract drift, format, lint, typecheck, build, tests, dependency audit,
      malware inspection, and repository supply-chain controls pass.
- [ ] The migration PR records redacted browser/device/network evidence and is
      linked for the later #114 coordinated staging gate.

## Backend verification for this handoff

The handoff revision must pass without modifying the canonical contract or
generated output:

```bash
npm run contract:check
npm run contract:validate
npm run contract:compatibility:test
npm run api-client:check
npm run api-client:test
npx jest --config ./test/jest-e2e.json --runInBand test/auth-operation-trace.e2e-spec.ts
npx jest --config ./test/jest-e2e.json --runInBand test/browser-session-transport.e2e-spec.ts
bash scripts/security/supply-chain-scan.sh
bash scripts/security/supply-chain-scan.test.sh
```

The operation trace binds all 40 generated methods to real controller routes and
documented statuses. Domain-specific PostgreSQL suites remain the evidence for
persistence and transactional branches; the route trace does not replace them.
