/**
 * Generated from contracts/openapi.json. Do not edit manually.
 * Regenerate with: npm run api-client:generate
 */

export interface paths {
  readonly '/api/auth/2fa/confirm': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Confirm a pending MFA enrollment */
    readonly post: operations['TwoFactorAuthController_confirm'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/2fa/disable': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Disable MFA after recent authentication */
    readonly post: operations['TwoFactorAuthController_disable'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/2fa/enable': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Begin MFA enrollment for the current user */
    readonly post: operations['TwoFactorAuthController_enable2fa'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/2fa/recovery-codes/regenerate': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Regenerate MFA recovery codes after recent authentication */
    readonly post: operations['TwoFactorAuthController_regenerate'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/browser/login/mfa/verify': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Verify MFA and issue a browser session */
    readonly post: operations['BrowserSessionController_verifyMfaLogin'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/browser/login/verify': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Verify a login code and continue with MFA when required */
    readonly post: operations['BrowserSessionController_verifyLogin'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/browser/logout': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /**
     * Revoke and clear the browser session
     * @description Send the backend-managed HttpOnly refresh cookie with credentials and no body or an empty JSON object. The response clears the cookie. Bearer, query, and body refresh credentials are rejected.
     */
    readonly post: operations['BrowserSessionController_logout'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/browser/oauth/google/complete': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /**
     * Complete a web Google OAuth transaction
     * @description Completes only transactions bound to the web consumer. Session credentials are written to the browser cookie and never returned in JSON.
     */
    readonly post: operations['BrowserSessionController_completeGoogle'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/browser/refresh': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /**
     * Rotate the browser refresh cookie
     * @description Send the backend-managed HttpOnly refresh cookie with credentials. Do not send a bearer token, query parameter, or JSON refresh credential. The response contains an access token but no refresh token; rotation is returned in Set-Cookie.
     */
    readonly post: operations['BrowserSessionController_refresh'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/browser/verify': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Verify contact ownership and issue a browser session */
    readonly post: operations['BrowserSessionController_verifySignup'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/change-password': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Change password for the authenticated user (revokes active sessions) */
    readonly post: operations['AuthController_changePassword'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/forgot-password': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Queue a purpose-bound password-recovery challenge (generic response) */
    readonly post: operations['AuthController_forgotPassword'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/forgot-password/resend': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Replace a purpose-bound challenge using its opaque handle */
    readonly post: operations['AuthController_resendRecovery'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/login': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Validate password and queue a login verification code */
    readonly post: operations['AuthController_login'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/login/mfa/verify': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Verify MFA and issue the pending login session */
    readonly post: operations['AuthController_verifyMfaLogin'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/login/resend': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Resend a pending login verification code */
    readonly post: operations['AuthController_resendLogin'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/login/verify': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Verify a login code and issue a session */
    readonly post: operations['AuthController_verifyLogin'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/logout': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Logout user and revoke session */
    readonly post: operations['AuthController_logout'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/me': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Restore authenticated account context and basic profile data */
    readonly get: operations['AuthController_getProfile'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    /** Update authenticated patient personal profile */
    readonly patch: operations['AuthController_updateProfile'];
    readonly trace?: never;
  };
  readonly '/api/auth/me/email-change/confirm': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Commit a verified email and revoke every session */
    readonly post: operations['EmailChangeController_confirm'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/me/email-change/request': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Request a verified email change */
    readonly post: operations['EmailChangeController_begin'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/me/email-change/resend': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Resend candidate email proof */
    readonly post: operations['EmailChangeController_resend'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/me/professional-profile': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    /** Update authenticated healthcare-professional basic profile */
    readonly patch: operations['AuthController_updateProfessionalProfile'];
    readonly trace?: never;
  };
  readonly '/api/auth/me/profile-photo': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get a short-lived, owner-authorized profile photo URL */
    readonly get: operations['ProfilePhotoController_get'];
    readonly put?: never;
    /** Upload or replace the authenticated person’s private profile photo */
    readonly post: operations['ProfilePhotoController_upload'];
    /** Remove the active profile photo and enqueue versioned cleanup */
    readonly delete: operations['ProfilePhotoController_remove'];
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/oauth/google/complete': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Consume a Google OAuth transaction exactly once */
    readonly post: operations['OAuthController_complete'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/oauth/google/link': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    readonly post?: never;
    /** Unlink Google after recent authentication */
    readonly delete: operations['OAuthController_unlink'];
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/oauth/google/link/transactions': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Start a recent-auth-bound Google linking transaction */
    readonly post: operations['OAuthController_startLink'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/oauth/google/transactions': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Start a nonce-bound Google signup or sign-in transaction */
    readonly post: operations['OAuthController_start'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/refresh': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /**
     * Refresh a mobile session using a JSON refresh credential
     * @description Mobile clients send refresh_token in the request JSON and receive the rotated refresh_token in response JSON. Browser clients use /api/auth/browser/refresh and keep the refresh credential in an HttpOnly cookie.
     */
    readonly post: operations['AuthController_refreshToken'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/registration/bootstrap': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get current self-service registration and legal-document metadata */
    readonly get: operations['AuthController_getRegistrationBootstrap'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/reset-password': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Complete password recovery with challenge ID and code */
    readonly post: operations['AuthController_resetPassword'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/sessions': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List active sessions owned by the caller */
    readonly get: operations['AuthController_listSessions'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/sessions/revoke': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Revoke a session owned by the caller */
    readonly post: operations['AuthController_revokeSession'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/sessions/revoke-all': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Revoke all sessions owned by the caller */
    readonly post: operations['AuthController_revokeAllSessions'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/signup': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Create a pending intent-based account */
    readonly post: operations['AuthController_signup'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/verify': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Verify email ownership and create first authenticated session */
    readonly post: operations['AuthController_verifySignup'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/auth/verify/resend': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Replace a purpose-bound challenge using its opaque handle */
    readonly post: operations['AuthController_resendVerification'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/bookings': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get all bookings for current user */
    readonly get: operations['BookingController_findAll'];
    readonly put?: never;
    /** Create a new booking */
    readonly post: operations['BookingController_create'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/bookings/{bookingId}/consultation': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Whether the patient can join this booking’s video consultation */
    readonly get: operations['PatientConsultationController_getStatus'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/bookings/{bookingId}/consultation/connected': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Report that the client connected; the server confirms it with the video provider */
    readonly post: operations['PatientConsultationController_connected'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/bookings/{bookingId}/consultation/join': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Get a short-lived token to join the video consultation */
    readonly post: operations['PatientConsultationController_join'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/bookings/{id}': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get booking by ID */
    readonly get: operations['BookingController_findOne'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/bookings/{id}/cancel': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    /** Cancel a booking */
    readonly patch: operations['BookingController_cancel'];
    readonly trace?: never;
  };
  readonly '/api/chat/history': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get chat history for the logged-in user */
    readonly get: operations['ChatController_getHistory'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/chat/send': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Send a message to the AI */
    readonly post: operations['ChatController_sendMessage'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/laboratories/{laboratoryId}/verification-documents': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List verification documents for a laboratory */
    readonly get: operations['LaboratoryVerificationDocumentsController_listLaboratoryDocuments'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/laboratories/{laboratoryId}/verification-documents/{documentType}/download': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Create a signed download URL for a laboratory document */
    readonly get: operations['LaboratoryVerificationDocumentsController_downloadLaboratoryDocument'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/laboratories/{laboratoryId}/verification-status': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get laboratory verification status */
    readonly get: operations['LaboratoryVerificationStatusController_getLaboratoryStatus'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/laboratories/{laboratoryId}/verification-status/approve': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Approve laboratory verification */
    readonly post: operations['LaboratoryVerificationStatusController_approve'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/laboratories/{laboratoryId}/verification-status/history': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List laboratory verification status history */
    readonly get: operations['LaboratoryVerificationStatusController_listHistory'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/laboratories/{laboratoryId}/verification-status/reject': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Reject laboratory verification */
    readonly post: operations['LaboratoryVerificationStatusController_reject'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/laboratories/{laboratoryId}/verification-status/under-review': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Move laboratory verification to under review */
    readonly post: operations['LaboratoryVerificationStatusController_markUnderReview'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/laboratories/auth/admin-setup': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Create a laboratory and its primary administrator account (platform admin only) */
    readonly post: operations['LaboratoryAuthController_setupAdministrator'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/laboratories/me/verification-documents': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List verification documents for current lab */
    readonly get: operations['LaboratoryVerificationDocumentsController_listMyDocuments'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/laboratories/me/verification-documents/{documentType}': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Upload or replace a verification document for current lab */
    readonly post: operations['LaboratoryVerificationDocumentsController_uploadMyDocument'];
    /** Delete a verification document for current lab */
    readonly delete: operations['LaboratoryVerificationDocumentsController_deleteMyDocument'];
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/laboratories/me/verification-documents/{documentType}/download': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Create a signed download URL for current lab document */
    readonly get: operations['LaboratoryVerificationDocumentsController_downloadMyDocument'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/laboratories/me/verification-status': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get verification status for current laboratory */
    readonly get: operations['LaboratoryVerificationStatusController_getMyStatus'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/laboratories/me/verification-status/submit': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Submit current laboratory for verification */
    readonly post: operations['LaboratoryVerificationStatusController_submitMyVerification'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/laboratories/setup/operating-hours': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get laboratory operating hours */
    readonly get: operations['LaboratoryPostApprovalController_listOperatingHours'];
    /** Set laboratory operating hours by day */
    readonly put: operations['LaboratoryPostApprovalController_setOperatingHours'];
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/laboratories/setup/staff': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List laboratory staff and invitations */
    readonly get: operations['LaboratoryPostApprovalController_listStaff'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/laboratories/setup/staff/invitations': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Invite a laboratory staff member */
    readonly post: operations['LaboratoryPostApprovalController_inviteStaff'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/laboratories/setup/staff/invitations/accept': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Accept a laboratory staff invitation */
    readonly post: operations['LaboratoryPostApprovalController_acceptStaffInvitation'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/laboratories/setup/tests': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List the laboratory test catalogue */
    readonly get: operations['LaboratoryPostApprovalController_listTests'];
    readonly put?: never;
    /** Add a test to the laboratory catalogue */
    readonly post: operations['LaboratoryPostApprovalController_createTest'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/laboratories/setup/tests/{testId}': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    /** Update a laboratory catalogue test */
    readonly patch: operations['LaboratoryPostApprovalController_updateTest'];
    readonly trace?: never;
  };
  readonly '/api/organizations/onboarding/{organizationId}/documents': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List uploaded and missing onboarding documents */
    readonly get: operations['OrganizationController_listForReview'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/organizations/onboarding/{organizationId}/documents/{documentType}/download': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Create a private document download URL */
    readonly get: operations['OrganizationController_downloadForReview'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/organizations/onboarding/{organizationId}/status': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get organization verification status */
    readonly get: operations['OrganizationController_getStatus'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/organizations/onboarding/{organizationId}/status/approve': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Approve organization */
    readonly post: operations['OrganizationController_approve'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/organizations/onboarding/{organizationId}/status/history': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List auditable organization status changes */
    readonly get: operations['OrganizationController_listHistory'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/organizations/onboarding/{organizationId}/status/reject': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Reject organization */
    readonly post: operations['OrganizationController_reject'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/organizations/onboarding/{organizationId}/status/under-review': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Mark organization under review */
    readonly post: operations['OrganizationController_markUnderReview'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/organizations/onboarding/admin-setup': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Create an organization and its primary administrator */
    readonly post: operations['OrganizationController_setup'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/organizations/onboarding/me/documents': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List uploaded and missing onboarding documents */
    readonly get: operations['OrganizationController_listMine'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/organizations/onboarding/me/documents/{documentType}': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Upload or replace an onboarding document */
    readonly post: operations['OrganizationController_uploadMine'];
    /** Delete an onboarding document before review */
    readonly delete: operations['OrganizationController_deleteMine'];
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/organizations/onboarding/me/documents/{documentType}/download': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Create a private document download URL */
    readonly get: operations['OrganizationController_downloadMine'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/organizations/onboarding/me/status': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get organization verification status */
    readonly get: operations['OrganizationController_getMyStatus'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/organizations/onboarding/me/submit': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Submit complete organization onboarding */
    readonly post: operations['OrganizationController_submitMine'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/organizations/onboarding/review/applications': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List organization review applications */
    readonly get: operations['OrganizationController_listApplications'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get professionals by speciality */
    readonly get: operations['ProfessionalController_findBySpeciality'];
    readonly put?: never;
    /** Create a professional profile (admin only) */
    readonly post: operations['ProfessionalController_createProfessional'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/{id}': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get professional details with grouped availability */
    readonly get: operations['ProfessionalController_findOne'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    /** Update a professional profile (admin only) */
    readonly patch: operations['ProfessionalController_updateProfessional'];
    readonly trace?: never;
  };
  readonly '/api/professionals/{id}/availabilities': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Add availability slots for a professional (admin only) */
    readonly post: operations['ProfessionalController_createAvailabilities'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/{id}/reviews': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get all reviews for a professional */
    readonly get: operations['ProfessionalController_getReviews'];
    readonly put?: never;
    /** Submit a review for a professional */
    readonly post: operations['ProfessionalController_createReview'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/{professionalId}/reject': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Reject a professional’s credentials (admin only) */
    readonly post: operations['ProfessionalVerificationStatusController_reject'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/{professionalId}/verification-documents': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List a professional’s verification documents (admin only) */
    readonly get: operations['ProfessionalVerificationDocumentsController_listProfessionalDocuments'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/{professionalId}/verification-documents/{documentType}/download': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get a signed download URL for a document (admin only) */
    readonly get: operations['ProfessionalVerificationDocumentsController_downloadProfessionalDocument'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/{professionalId}/verification-status/history': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List verification status history (admin only) */
    readonly get: operations['ProfessionalVerificationStatusController_listHistory'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/{professionalId}/verify': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Approve a professional’s credentials (admin only) */
    readonly post: operations['ProfessionalVerificationStatusController_verify'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/me': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get current professional onboarding profile */
    readonly get: operations['ProfessionalController_findMe'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/me/availabilities': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Add availability slots for current professional */
    readonly post: operations['ProfessionalController_createMyAvailabilities'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/me/bookings/{bookingId}/accept': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    /** Accept an appointment request */
    readonly patch: operations['ProfessionalController_acceptMyBooking'];
    readonly trace?: never;
  };
  readonly '/api/professionals/me/bookings/{bookingId}/consultation': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Whether the professional can join this video consultation */
    readonly get: operations['ProfessionalConsultationController_getStatus'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/me/bookings/{bookingId}/consultation/connected': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Report that the client connected; the server confirms it with the video provider */
    readonly post: operations['ProfessionalConsultationController_connected'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/me/bookings/{bookingId}/consultation/end': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** End the consultation. Only the professional can complete it. */
    readonly post: operations['ProfessionalConsultationController_end'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/me/bookings/{bookingId}/consultation/join': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Get a short-lived token to join the video consultation */
    readonly post: operations['ProfessionalConsultationController_join'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/me/bookings/{bookingId}/reject': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    /** Reject an appointment request */
    readonly patch: operations['ProfessionalController_rejectMyBooking'];
    readonly trace?: never;
  };
  readonly '/api/professionals/me/dashboard': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get current professional dashboard data */
    readonly get: operations['ProfessionalController_getMyDashboard'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/me/patients': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Search and list current professional patients */
    readonly get: operations['ProfessionalController_getMyPatients'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/me/patients/{patientId}': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get one patient profile with consultation history */
    readonly get: operations['ProfessionalController_getMyPatientProfile'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/me/patients/{patientId}/consultations': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List one patient consultation history */
    readonly get: operations['ProfessionalController_getMyPatientConsultations'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/me/patients/{patientId}/notes': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List notes for one patient */
    readonly get: operations['ProfessionalController_getMyPatientNotes'];
    readonly put?: never;
    /** Create a note for one patient */
    readonly post: operations['ProfessionalController_createMyPatientNote'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/me/patients/{patientId}/notes/{noteId}': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    /** Update one patient note */
    readonly patch: operations['ProfessionalController_updateMyPatientNote'];
    readonly trace?: never;
  };
  readonly '/api/professionals/me/profile': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    /** Create or update current professional practice profile */
    readonly put: operations['ProfessionalController_upsertMeProfile'];
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/me/verification-documents': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** List the current professional’s verification documents */
    readonly get: operations['ProfessionalVerificationDocumentsController_listMyDocuments'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/me/verification-documents/{documentType}': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly get?: never;
    readonly put?: never;
    /** Upload a professional verification document */
    readonly post: operations['ProfessionalVerificationDocumentsController_uploadMyDocument'];
    /** Delete an uploaded verification document */
    readonly delete: operations['ProfessionalVerificationDocumentsController_deleteMyDocument'];
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/me/verification-documents/{documentType}/download': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get a signed download URL for a document */
    readonly get: operations['ProfessionalVerificationDocumentsController_downloadMyDocument'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/professionals/me/verification-status': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get the current professional’s verification status */
    readonly get: operations['ProfessionalVerificationStatusController_getMyStatus'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/public/discovery/contract': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get the query limits and allowlists for public discovery */
    readonly get: operations['PublicDiscoveryController_getContract'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/public/professionals': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /**
     * Search the directory of approved professionals
     * @description Returns active, approved professionals owned by active accounts. The search term matches the display name or the speciality name, ignoring case. Results are ordered by the requested sort and then by identifier.
     */
    readonly get: operations['PublicProfessionalController_list'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/public/professionals/{id}': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /**
     * Get the public profile of one approved professional
     * @description Returns the profile only while the professional is publicly visible. The rating and review count are aggregated from the review records; no individual review is returned. Text fields are plain text, never HTML.
     */
    readonly get: operations['PublicProfessionalController_findOne'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/public/professionals/{id}/availability': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /**
     * Get the open future slots of one approved professional
     * @description Returns the slots inside the requested dates that start after the response is produced, are still offered, and are not occupied by a booking, in pages of at most 500 ordered by start instant; send next_cursor as cursor, with the same dates, to read the next page. Every slot declares the IANA time zone its date and times are local to and its start and end as UTC instants; no time is local to the server. Availability is information, not a reservation: a returned slot can be taken at any moment, and booking creation revalidates and reserves the slot atomically and can still refuse it.
     */
    readonly get: operations['PublicProfessionalController_findAvailability'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/public/specialities': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /**
     * List active specialities
     * @description Ordered by name without regard to case, then by identifier. The optional search term matches any part of the name, ignoring case.
     */
    readonly get: operations['PublicSpecialityController_list'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/public/specialities/{id}': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get one active speciality */
    readonly get: operations['PublicSpecialityController_findOne'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/specialities': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get all active specialities */
    readonly get: operations['SpecialityController_findAll'];
    readonly put?: never;
    /** Create a new speciality (admin only) */
    readonly post: operations['SpecialityController_create'];
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    readonly patch?: never;
    readonly trace?: never;
  };
  readonly '/api/specialities/{id}': {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** Get a speciality by ID */
    readonly get: operations['SpecialityController_findOne'];
    readonly put?: never;
    readonly post?: never;
    readonly delete?: never;
    readonly options?: never;
    readonly head?: never;
    /** Update a speciality (admin only) */
    readonly patch: operations['SpecialityController_update'];
    readonly trace?: never;
  };
}
export type webhooks = Record<string, never>;
export interface components {
  schemas: {
    readonly AcceptLaboratoryStaffInvitationDto: {
      /** @example a memorable patient passphrase */
      readonly password: string;
      /** @example +2348012345678 */
      readonly phone?: string;
      /** @description Invitation token from the email link */
      readonly token: string;
    };
    readonly AcceptLaboratoryStaffInvitationResponseDto: {
      /** @example laboratory staff invitation accepted successfully */
      readonly message: string;
      readonly staff: components['schemas']['LaboratoryStaffResponseDto'];
    };
    readonly AcceptLaboratoryStaffInvitationResponseDtoData: {
      readonly staff: components['schemas']['LaboratoryStaffResponseDto'];
    };
    readonly ApiErrorResponseDto: {
      /** @example null */
      readonly data: Record<string, never> | null;
      /** @example Bad Request */
      readonly error: string | null;
      /**
       * @description Stable machine-readable error code when defined
       * @example AUTH_CHALLENGE_COOLDOWN
       */
      readonly error_code?: string;
      readonly message: string | readonly string[];
      /** @example POST */
      readonly method: string;
      /** @example /api/auth/login */
      readonly path: string;
      /**
       * Format: uuid
       * @description Server-generated request correlation identifier
       */
      readonly request_id: string;
      /**
       * @description Bounded retry delay for retryable failures
       * @example 42
       */
      readonly retry_after_seconds?: number;
      /** @example 400 */
      readonly status_code: number;
      /**
       * Format: date-time
       * @example 2026-01-15T10:30:00.000Z
       */
      readonly timestamp: string;
    };
    readonly ApiMessageResponseDto: {
      /** @example Operation completed successfully */
      readonly message: string;
    };
    readonly ApiSuccessResponseDto: {
      readonly data: unknown;
      /** @example null */
      readonly message: string | null;
      readonly meta?: Record<string, never>;
      /** @example 200 */
      readonly status_code: number;
    };
    readonly AuthAccountProfileResponseDto: {
      readonly country: string | null;
      readonly dob: string | null;
      readonly gender: string | null;
      readonly image: string | null;
      readonly middle_name: string | null;
      readonly phone: string | null;
      /** Format: date-time */
      readonly updated_at: string;
    };
    readonly AuthAccountResponseDto: {
      /** Format: date-time */
      readonly created_at: string;
      readonly email: string;
      readonly email_verified: boolean;
      readonly first_name: string;
      /** Format: uuid */
      readonly id: string;
      readonly last_name: string;
      readonly profile: components['schemas']['AuthAccountProfileResponseDto'];
      /** @enum {string} */
      readonly status: AuthAccountResponseDtoStatus;
    };
    readonly AuthChallengeContinuationDto: {
      /** Format: uuid */
      readonly challenge_id: string;
      /** @example 600 */
      readonly expires_in_seconds: number;
      /** @example Verification code queued */
      readonly message: string;
      /** @example 60 */
      readonly resend_after_seconds: number;
    };
    readonly AuthChallengeContinuationDtoData: {
      /** Format: uuid */
      readonly challenge_id: string;
      /** @example 600 */
      readonly expires_in_seconds: number;
      /** @example 60 */
      readonly resend_after_seconds: number;
    };
    readonly AuthChallengeErrorResponseDto: {
      /** @example null */
      readonly data: Record<string, never> | null;
      /** @example Bad Request */
      readonly error: string | null;
      /**
       * @description Stable machine-readable error code when defined
       * @example AUTH_CHALLENGE_COOLDOWN
       * @enum {string}
       */
      readonly error_code: AuthChallengeErrorResponseDtoError_code;
      readonly message: string | readonly string[];
      /** @example POST */
      readonly method: string;
      /** @example /api/auth/login */
      readonly path: string;
      /**
       * Format: uuid
       * @description Server-generated request correlation identifier
       */
      readonly request_id: string;
      /**
       * @description Bounded retry delay for retryable failures
       * @example 42
       */
      readonly retry_after_seconds?: number;
      /** @example 400 */
      readonly status_code: number;
      /**
       * Format: date-time
       * @example 2026-01-15T10:30:00.000Z
       */
      readonly timestamp: string;
    };
    readonly AuthContextResponseDto: {
      readonly account: components['schemas']['AuthAccountResponseDto'];
      /** Format: uuid */
      readonly active_organization_id: string | null;
      readonly capabilities: readonly string[];
      readonly memberships: readonly components['schemas']['AuthMembershipResponseDto'][];
      readonly personas: readonly components['schemas']['AuthPersonaResponseDto'][];
      readonly professional:
        components['schemas']['AuthProfessionalResponseDto'] | null;
      readonly session: components['schemas']['AuthSessionContextResponseDto'];
    };
    readonly AuthMembershipResponseDto: {
      /** Format: uuid */
      readonly organization_id: string;
      readonly organization_is_active: boolean;
      readonly organization_name: string;
      /** @enum {string} */
      readonly organization_type: PathsApiOrganizationsOnboardingReviewApplicationsGetParametersQueryOrganization_type;
      /** @enum {string} */
      readonly organization_verification_status: PathsApiOrganizationsOnboardingReviewApplicationsGetParametersQueryVerification_status;
      readonly permission_overrides: readonly string[];
      /** @enum {string} */
      readonly role: AuthMembershipResponseDtoRole;
      /** @enum {string} */
      readonly status: AuthMembershipResponseDtoStatus;
    };
    readonly AuthMeResponseDto: {
      readonly account_context: components['schemas']['AuthContextResponseDto'];
      /** @description Patient address; null when no active patient persona is present */
      readonly address: string | null;
    };
    readonly AuthPersonaResponseDto: {
      readonly is_active: boolean;
      /** @enum {string} */
      readonly type: AuthPersonaResponseDtoType;
    };
    readonly AuthProfessionalResponseDto: {
      readonly is_active: boolean;
      readonly profile_setup_completed: boolean;
      /** @enum {string} */
      readonly verification_status: AuthProfessionalResponseDtoVerification_status;
    };
    readonly AuthSessionContextResponseDto: {
      /** Format: date-time */
      readonly expires_at: string;
      /** Format: uuid */
      readonly id: string;
      /** Format: date-time */
      readonly last_used_at: string | null;
    };
    readonly AvailabilitySlotDto: {
      /** @example 2026-07-15 */
      readonly date: string;
      /** @example 09:30 */
      readonly end_time: string;
      /** @example 09:00 */
      readonly start_time: string;
    };
    readonly AvailabilitySlotResponseDto: {
      readonly end_time: string;
      readonly id: string;
      readonly is_available: boolean;
      readonly start_time: string;
    };
    readonly BookingResponseDto: {
      readonly amount: number;
      readonly booking_date: string;
      readonly booking_time: string;
      readonly consultation_type: string;
      /** Format: date-time */
      readonly created_at: string;
      readonly id: string;
      readonly is_paid: boolean;
      readonly notes?: string;
      readonly patient_id: string;
      /** @enum {string} */
      readonly payment_status: BookingResponseDtoPayment_status;
      readonly professional_id: string;
      readonly professional_image?: string;
      readonly professional_name: string;
      readonly speciality_id: string;
      readonly speciality_name: string;
      readonly status: string;
    };
    readonly BrowserSessionResponseDto: {
      /** @description Short-lived access JWT for in-memory use only */
      readonly access_token: string;
      readonly account_context: components['schemas']['AuthContextResponseDto'];
      /** @example login success */
      readonly message: string;
      /** Format: date-time */
      readonly session_expires_at: string;
      /** Format: uuid */
      readonly session_id: string;
    };
    readonly BrowserSessionResponseDtoData: {
      /** @description Short-lived access JWT for in-memory use only */
      readonly access_token: string;
      readonly account_context: components['schemas']['AuthContextResponseDto'];
      /** Format: date-time */
      readonly session_expires_at: string;
      /** Format: uuid */
      readonly session_id: string;
    };
    readonly BulkCreateAvailabilityDto: {
      readonly slots: readonly components['schemas']['AvailabilitySlotDto'][];
    };
    readonly ChangeMfaDto: {
      readonly code: string;
      readonly password: string;
    };
    readonly ChangePasswordDto: {
      /**
       * @description Current password
       * @example OldPassword123!
       */
      readonly currentPassword: string;
      /**
       * @description New password: 8+ Unicode characters, max 1024 UTF-8 bytes
       * @example a memorable patient passphrase
       */
      readonly newPassword: string;
    };
    readonly ChangePasswordResponseDto: {
      /** @example password changed */
      readonly message: string;
      /**
       * @description The current session and all other sessions have been revoked.
       * @example true
       */
      readonly session_terminated: boolean;
    };
    readonly ChangePasswordResponseDtoData: {
      /**
       * @description The current session and all other sessions have been revoked.
       * @example true
       */
      readonly session_terminated: boolean;
    };
    readonly ChatHistoryResponseDto: {
      readonly chats: readonly components['schemas']['ChatSessionResponseDto'][];
      readonly messages: readonly components['schemas']['ChatMessageResponseDto'][];
    };
    readonly ChatMessageResponseDto: {
      /** @example 550e8400-e29b-41d4-a716-446655440000 */
      readonly chat_id: string;
      /** @example What are common flu symptoms? */
      readonly content: string;
      /**
       * Format: date-time
       * @example 2026-01-15T10:30:00.000Z
       */
      readonly created_at: string;
      /** @example 550e8400-e29b-41d4-a716-446655440001 */
      readonly id: string;
      /**
       * @example user
       * @enum {string}
       */
      readonly sender: ChatMessageResponseDtoSender;
      /**
       * Format: date-time
       * @example 2026-01-15T10:30:00.000Z
       */
      readonly updated_at: string;
    };
    readonly ChatSessionResponseDto: {
      /**
       * Format: date-time
       * @example 2026-01-15T10:30:00.000Z
       */
      readonly created_at: string;
      /** @example 550e8400-e29b-41d4-a716-446655440000 */
      readonly id: string;
      /**
       * Format: date-time
       * @example 2026-01-15T10:31:00.000Z
       */
      readonly updated_at: string;
    };
    readonly CompleteGoogleOAuthDto: {
      /** @description Google-signed OpenID Connect ID token */
      readonly id_token: string;
      /** Format: uuid */
      readonly transaction_id: string;
      readonly transaction_token: string;
    };
    readonly ConfirmEmailChangeDto: {
      /** Format: uuid */
      readonly challenge_id: string;
      readonly code: string;
    };
    readonly ConfirmMfaDto: {
      readonly code: string;
    };
    readonly ConsultationSessionSummaryDto: {
      /** @description Last instant either party may join. */
      readonly closes_at: string;
      readonly id: string;
      /** @description Earliest instant either party may join. */
      readonly opens_at: string;
      /** @enum {string} */
      readonly status: ConsultationSessionSummaryDtoStatus;
    };
    readonly ConsultationStatusResponseDto: {
      readonly booking_id: string;
      /** @description Computed from the server clock. Clients must not do date maths. */
      readonly can_join: boolean;
      readonly closes_at: string;
      readonly opens_at: string;
      /** @enum {string|null} */
      readonly reason?: ConsultationStatusResponseDtoReason;
      /** @enum {string|null} */
      readonly session_status?: ConsultationSessionSummaryDtoStatus;
      /** @enum {string} */
      readonly state: ConsultationStatusResponseDtoState;
    };
    /** @enum {string} */
    readonly ConsultationType: ConsultationType;
    readonly CreateBookingDto: {
      /** @example 2024-02-10 */
      readonly booking_date: string;
      /** @example 10:00 */
      readonly booking_time: string;
      /**
       * @example video
       * @enum {string}
       */
      readonly consultation_type: CreateBookingDtoConsultation_type;
      readonly notes?: string;
      /** @example 123e4567-e89b-12d3-a456-426614174000 */
      readonly professional_id: string;
    };
    readonly CreateLaboratoryTestDto: {
      /** @example Full Blood Count */
      readonly name: string;
      /** @example 15000 */
      readonly price: number;
      /**
       * @description Expected turnaround time in minutes
       * @example 1440
       */
      readonly turnaround_time_minutes: number;
    };
    readonly CreateProfessionalDto: {
      /** @example Experienced general practitioner. */
      readonly about?: string;
      /** @example 5000 */
      readonly consultation_fee: number;
      /**
       * @default both
       * @enum {string}
       */
      readonly consultation_type: ConsultationType;
      readonly image?: string;
      /** @example MDCN-123456 */
      readonly license_number?: string;
      /** @example 123e4567-e89b-12d3-a456-426614174001 */
      readonly speciality_id: string;
      /** @example 123e4567-e89b-12d3-a456-426614174000 */
      readonly user_id: string;
      /**
       * @default pending
       * @enum {string}
       */
      readonly verification_status: AuthProfessionalResponseDtoVerification_status;
      /** @example 8 */
      readonly years_of_experience?: number;
    };
    readonly CreateProfessionalPatientNoteDto: {
      /** @example Patient reports recurring headaches in the evenings. Advised hydration and reduced screen time. */
      readonly content: string;
    };
    readonly CreateReviewDto: {
      /**
       * @description Completed booking that proves the patient-professional care relationship.
       * @example 123e4567-e89b-12d3-a456-426614174000
       */
      readonly booking_id: string;
      /** @example Very helpful and professional. */
      readonly comment?: string;
      /** @example 5 */
      readonly rating: number;
    };
    readonly CreateSpecialityDto: {
      /** @example General medical consultations */
      readonly description?: string;
      /** @example stethoscope.png */
      readonly icon?: string;
      /** @example General Doctor */
      readonly name: string;
    };
    readonly EmailChangeChallengeDto: {
      /** Format: uuid */
      readonly challenge_id: string;
      readonly expires_in_seconds: number;
      readonly resend_after_seconds: number;
    };
    readonly EmailChangeCommittedDto: {
      /** @example true */
      readonly sessions_revoked: boolean;
    };
    readonly EmailChangeHandleDto: {
      /** Format: uuid */
      readonly challenge_id: string;
    };
    readonly EmailChangeStepUpErrorResponseDto: components['schemas']['ApiErrorResponseDto'] & {
      /** @enum {string} */
      readonly error_code: EmailChangeStepUpErrorResponseDtoError_code;
    };
    readonly EnableTwoFactorAuthDataDto: {
      /** @example 600 */
      readonly expires_in_seconds: number;
      readonly qrCodeUrl: string;
      /** @description Enrollment secret; returned once and must be protected. */
      readonly secret: string;
    };
    readonly FirstMfaEnrollmentRequest: {
      readonly password: string;
    };
    readonly ForgotPasswordDto: {
      /**
       * @description User email address
       * @example user@example.com
       */
      readonly email: string;
    };
    readonly GoogleOAuthTransactionResponseDto: {
      readonly audience: string;
      readonly expires_in_seconds: number;
      readonly nonce: string;
      /** Format: uuid */
      readonly transaction_id: string;
      readonly transaction_token: string;
    };
    readonly GooglePatientSignupTransactionRequest: {
      readonly accepted_privacy_version: string;
      readonly accepted_terms_version: string;
      /** @description Exact Google OAuth client ID used by this client */
      readonly audience: string;
      /** @enum {string} */
      readonly consumer: GooglePatientSignupTransactionRequestConsumer;
      /** @enum {string} */
      readonly intent: GooglePatientSignupTransactionRequestIntent;
      /** @enum {string} */
      readonly operation: GooglePatientSignupTransactionRequestOperation;
    };
    readonly GoogleProfessionalSignupTransactionRequest: {
      readonly accepted_privacy_version: string;
      readonly accepted_terms_version: string;
      /** @description Exact Google OAuth client ID used by this client */
      readonly audience: string;
      /** @enum {string} */
      readonly consumer: GooglePatientSignupTransactionRequestConsumer;
      /** @enum {string} */
      readonly intent: GoogleProfessionalSignupTransactionRequestIntent;
      /** @enum {string} */
      readonly operation: GooglePatientSignupTransactionRequestOperation;
    };
    readonly GoogleSignInTransactionRequest: {
      /** @description Exact Google OAuth client ID used by this client */
      readonly audience: string;
      /** @enum {string} */
      readonly consumer: GooglePatientSignupTransactionRequestConsumer;
      /** @enum {string} */
      readonly operation: GoogleSignInTransactionRequestOperation;
    };
    readonly GroupedAvailabilityDto: {
      readonly date: string;
      readonly slots: readonly components['schemas']['AvailabilitySlotResponseDto'][];
    };
    /** @description hospital registration. The server derives the organization type from intent. */
    readonly HospitalSignupRequest: {
      /** @description Use privacy.version from GET /api/auth/registration/bootstrap; the current value can change. */
      readonly accepted_privacy_version: string;
      /** @description Use terms.version from GET /api/auth/registration/bootstrap; the current value can change. */
      readonly accepted_terms_version: string;
      /**
       * Format: email
       * @example person@example.com
       */
      readonly email: string;
      /** @example Example */
      readonly first_name: string;
      /** @enum {string} */
      readonly intent: HospitalSignupRequestIntent;
      /** @example Person */
      readonly last_name: string;
      readonly organization: components['schemas']['OrganizationRegistrationDto'];
      /**
       * Format: password
       * @description 8+ Unicode characters, no composition rule, max 1024 UTF-8 bytes
       */
      readonly password: string;
    };
    readonly InviteLaboratoryStaffDto: {
      /** @example amara@laboratory.example */
      readonly email: string;
      /** @example Amara Okafor */
      readonly full_name: string;
      /**
       * @example scientist
       * @enum {string}
       */
      readonly role: InviteLaboratoryStaffDtoRole;
    };
    readonly InviteLaboratoryStaffResponseDto: {
      /** @example laboratory staff invitation sent successfully */
      readonly message: string;
      readonly staff: components['schemas']['LaboratoryStaffResponseDto'];
    };
    readonly InviteLaboratoryStaffResponseDtoData: {
      readonly staff: components['schemas']['LaboratoryStaffResponseDto'];
    };
    readonly JoinConsultationResponseDto: {
      /** @description When the token stops being accepted. */
      readonly expires_at: string;
      /**
       * @description Derived by the server from the booking, never requested.
       * @enum {string}
       */
      readonly party: JoinConsultationResponseDtoParty;
      readonly session: components['schemas']['ConsultationSessionSummaryDto'];
      /** @description Short-lived single-room join token. Never log it or store it on the device. */
      readonly token: string;
      /** @description Media server URL the client connects to. */
      readonly url: string;
    };
    readonly LaboratoryAdministratorSetupDto: {
      /** @example tunde@medcheck.example */
      readonly email: string;
      /** @example Tunde Adebayo */
      readonly full_name: string;
      /** @example a memorable patient passphrase */
      readonly password: string;
      /** @example +2348098765432 */
      readonly phone: string;
    };
    readonly LaboratoryAdministratorSetupResponseDto: {
      /** @example tunde@medcheck.example */
      readonly email: string;
      /** @example Tunde Adebayo */
      readonly full_name: string;
      /** @example 550e8400-e29b-41d4-a716-446655440001 */
      readonly id: string;
      /** @example true */
      readonly is_primary: boolean;
      /**
       * @example owner
       * @enum {string}
       */
      readonly membership_role: AuthMembershipResponseDtoRole;
      /** @example +2348098765432 */
      readonly phone: string;
      /** @example 550e8400-e29b-41d4-a716-446655440002 */
      readonly user_id: string;
    };
    readonly LaboratoryAdminSetupDto: {
      readonly administrator: components['schemas']['LaboratoryAdministratorSetupDto'];
      readonly laboratory: components['schemas']['LaboratorySetupDto'];
    };
    readonly LaboratoryAdminSetupResponseDto: {
      readonly administrator: components['schemas']['LaboratoryAdministratorSetupResponseDto'];
      readonly laboratory: components['schemas']['LaboratorySetupResponseDto'];
      /** @example laboratory administrator setup completed successfully */
      readonly message: string;
      /**
       * @description Administrator must verify their email before receiving credentials.
       * @example true
       */
      readonly verification_required: boolean;
    };
    readonly LaboratoryAdminSetupResponseDtoData: {
      readonly administrator: components['schemas']['LaboratoryAdministratorSetupResponseDto'];
      readonly laboratory: components['schemas']['LaboratorySetupResponseDto'];
      /**
       * @description Administrator must verify their email before receiving credentials.
       * @example true
       */
      readonly verification_required: boolean;
    };
    readonly LaboratoryOperatingHourResponseDto: {
      /** @example 18:00 */
      readonly closes_at: string | null;
      /** @enum {string} */
      readonly day_of_week: LaboratoryOperatingHourResponseDtoDay_of_week;
      readonly id: string;
      readonly is_closed: boolean;
      /** @example 08:00 */
      readonly opens_at: string | null;
      /** Format: date-time */
      readonly updated_at: string;
    };
    readonly LaboratorySetupDto: {
      /** @example 12 Admiralty Way, Lekki, Lagos */
      readonly address: string;
      /** @example hello@medcheck.example */
      readonly contact_email: string;
      /** @example +2348012345678 */
      readonly contact_phone: string;
      /** @example LAB-987654 */
      readonly license_number: string;
      /** @example MedCheck Diagnostics */
      readonly name: string;
      /** @example Lagos */
      readonly region: string;
      /** @example RC-123456 */
      readonly registration_number: string;
    };
    readonly LaboratorySetupResponseDto: {
      /** @example 12 Admiralty Way, Lekki, Lagos */
      readonly address: string;
      /** @example hello@medcheck.example */
      readonly contact_email: string;
      /** @example +2348012345678 */
      readonly contact_phone: string;
      /**
       * Format: date-time
       * @example 2026-07-11T10:30:00.000Z
       */
      readonly created_at: string;
      /** @example 550e8400-e29b-41d4-a716-446655440000 */
      readonly id: string;
      /** @example true */
      readonly is_active: boolean;
      /** @example LAB-987654 */
      readonly license_number: string;
      /** @example MedCheck Diagnostics */
      readonly name: string;
      /**
       * @example admin_setup_completed
       * @enum {string}
       */
      readonly onboarding_status: LaboratorySetupResponseDtoOnboarding_status;
      /** @example Lagos */
      readonly region: string;
      /** @example RC-123456 */
      readonly registration_number: string;
      /** @example null */
      readonly verification_rejection_reason: string | null;
      /**
       * @example pending
       * @enum {string}
       */
      readonly verification_status: PathsApiOrganizationsOnboardingReviewApplicationsGetParametersQueryVerification_status;
    };
    /** @description laboratory registration. The server derives the organization type from intent. */
    readonly LaboratorySignupRequest: {
      /** @description Use privacy.version from GET /api/auth/registration/bootstrap; the current value can change. */
      readonly accepted_privacy_version: string;
      /** @description Use terms.version from GET /api/auth/registration/bootstrap; the current value can change. */
      readonly accepted_terms_version: string;
      /**
       * Format: email
       * @example person@example.com
       */
      readonly email: string;
      /** @example Example */
      readonly first_name: string;
      /** @enum {string} */
      readonly intent: LaboratorySignupRequestIntent;
      /** @example Person */
      readonly last_name: string;
      readonly organization: components['schemas']['OrganizationRegistrationDto'];
      /**
       * Format: password
       * @description 8+ Unicode characters, no composition rule, max 1024 UTF-8 bytes
       */
      readonly password: string;
    };
    readonly LaboratoryStaffResponseDto: {
      /** Format: date-time */
      readonly accepted_at: string | null;
      /** Format: date-time */
      readonly created_at: string;
      readonly email: string;
      readonly full_name: string;
      readonly id: string;
      /** Format: date-time */
      readonly invitation_expires_at: string | null;
      /** @enum {string} */
      readonly role: InviteLaboratoryStaffDtoRole;
      /** @enum {string} */
      readonly status: LaboratoryStaffResponseDtoStatus;
      /** Format: date-time */
      readonly updated_at: string;
      readonly user_id: string | null;
    };
    readonly LaboratoryTestResponseDto: {
      /** Format: date-time */
      readonly created_at: string;
      readonly id: string;
      readonly is_active: boolean;
      readonly name: string;
      readonly price: number;
      readonly turnaround_time_minutes: number;
      /** Format: date-time */
      readonly updated_at: string;
    };
    readonly LaboratoryVerificationDocumentDownloadDto: {
      /** @example 300 */
      readonly expires_in_seconds: number;
      /** @example https://signed-url.example.com/document */
      readonly url: string;
    };
    readonly LaboratoryVerificationDocumentResponseDto: {
      /**
       * Format: date-time
       * @example 2026-07-15T10:30:00.000Z
       */
      readonly created_at: string;
      /**
       * @example laboratory_license
       * @enum {string}
       */
      readonly document_type: PathsApiLaboratoriesLaboratoryIdVerificationDocumentsDocumentTypeDownloadGetParametersPathDocumentType;
      /** @example 1048576 */
      readonly file_size: number;
      /** @example 550e8400-e29b-41d4-a716-446655440000 */
      readonly id: string;
      /** @example application/pdf */
      readonly mime_type: string;
      /** @example license.pdf */
      readonly original_filename: string;
      /**
       * Format: date-time
       * @example 2026-07-15T10:30:00.000Z
       */
      readonly updated_at: string;
    };
    readonly LaboratoryVerificationDocumentsStatusDto: {
      readonly documents: readonly components['schemas']['LaboratoryVerificationDocumentResponseDto'][];
      /** @example false */
      readonly is_complete: boolean;
      /**
       * @example [
       *       "cac_registration"
       *     ]
       */
      readonly missing_document_types: readonly PathsApiLaboratoriesLaboratoryIdVerificationDocumentsDocumentTypeDownloadGetParametersPathDocumentType[];
    };
    readonly LaboratoryVerificationStatusHistoryResponseDto: {
      /** @example ad09bc1e-3644-4ca9-82f2-2e597db2d6ac */
      readonly changed_by_user_id: string;
      /**
       * Format: date-time
       * @example 2026-07-17T10:30:00.000Z
       */
      readonly created_at: string;
      /** @example e2db2a75-f98d-4c1e-a4c0-0f2fb9c96f83 */
      readonly id: string;
      /** @example 9e0f3a29-2b1c-4d83-9e29-3f2d6a9a21bd */
      readonly laboratory_id: string;
      /**
       * @example under_review
       * @enum {string}
       */
      readonly new_status: PathsApiOrganizationsOnboardingReviewApplicationsGetParametersQueryVerification_status;
      /**
       * @example submitted
       * @enum {string|null}
       */
      readonly previous_status?: PathsApiOrganizationsOnboardingReviewApplicationsGetParametersQueryVerification_status;
      /** @example The submitted license is expired. */
      readonly reason?: string | null;
    };
    readonly LaboratoryVerificationStatusResponseDto: {
      /** @example 9e0f3a29-2b1c-4d83-9e29-3f2d6a9a21bd */
      readonly laboratory_id: string;
      /**
       * @example verification_submitted
       * @enum {string}
       */
      readonly onboarding_status: LaboratorySetupResponseDtoOnboarding_status;
      /**
       * Format: date-time
       * @example 2026-07-17T10:30:00.000Z
       */
      readonly updated_at: string;
      /** @example The submitted license is expired. */
      readonly verification_rejection_reason?: string | null;
      /**
       * @example submitted
       * @enum {string}
       */
      readonly verification_status: PathsApiOrganizationsOnboardingReviewApplicationsGetParametersQueryVerification_status;
    };
    /** @enum {string} */
    readonly LegalDocumentType: LegalDocumentType;
    readonly LoginChallengeResponseDto: {
      /** Format: uuid */
      readonly challenge_id: string;
      /** @example 600 */
      readonly expires_in_seconds: number;
      /** @example Verification code queued */
      readonly message: string;
      /** @example 60 */
      readonly resend_after_seconds: number;
    };
    readonly LoginChallengeResponseDtoData: {
      /** Format: uuid */
      readonly challenge_id: string;
      /** @example 600 */
      readonly expires_in_seconds: number;
      /** @example 60 */
      readonly resend_after_seconds: number;
    };
    readonly LoginDto: {
      /**
       * @description User email address
       * @example john.doe@example.com
       */
      readonly email: string;
      /**
       * @description User password
       * @example SecurePassword123!
       */
      readonly password: string;
    };
    readonly LoginResponseDto: {
      /** @description JWT access token with 15 minutes expiration */
      readonly access_token: string;
      /** @description Server-resolved account, persona, membership, verification, and capability context */
      readonly account_context: components['schemas']['AuthContextResponseDto'];
      /** @example login success */
      readonly message: string;
      /** @description Opaque, rotating refresh credential */
      readonly refresh_token: string;
      /** Format: date-time */
      readonly session_expires_at: string;
      /** @example 550e8400-e29b-41d4-a716-446655440000 */
      readonly session_id: string;
    };
    readonly LoginResponseDtoData: {
      /** @description JWT access token with 15 minutes expiration */
      readonly access_token: string;
      /** @description Server-resolved account, persona, membership, verification, and capability context */
      readonly account_context: components['schemas']['AuthContextResponseDto'];
      /** @description Opaque, rotating refresh credential */
      readonly refresh_token: string;
      /** Format: date-time */
      readonly session_expires_at: string;
      /** @example 550e8400-e29b-41d4-a716-446655440000 */
      readonly session_id: string;
    };
    readonly LogoutDto: {
      /**
       * Format: uuid
       * @description Current session UUID
       * @example 550e8400-e29b-41d4-a716-446655440000
       */
      readonly session_id: string;
    };
    readonly LogoutResponseDto: {
      /** @example logout success */
      readonly message: string;
    };
    readonly MfaChallengeResponseDto: {
      /** @example 600 */
      readonly expires_in_seconds: number;
      /** @example MFA verification required. */
      readonly message: string;
      /** Format: uuid */
      readonly mfa_challenge_id: string;
    };
    readonly MfaChallengeResponseDtoData: {
      /** @example 600 */
      readonly expires_in_seconds: number;
      /** Format: uuid */
      readonly mfa_challenge_id: string;
    };
    readonly MfaRecoveryCodesResponseDto: {
      readonly message: string;
      /** @description Shown once. Store offline. */
      readonly recovery_codes: readonly string[];
    };
    readonly MfaRecoveryCodesResponseDtoData: {
      /** @description Shown once. Store offline. */
      readonly recovery_codes: readonly string[];
    };
    readonly MfaReenrollmentRequest: {
      readonly current_code: string;
      readonly password: string;
    };
    readonly OAuthContactVerificationResponseDto: {
      /** Format: uuid */
      readonly challenge_id: string;
      /**
       * @example OAUTH_CONTACT_VERIFICATION_REQUIRED
       * @enum {string}
       */
      readonly error_code: OAuthContactVerificationResponseDtoError_code;
      /** @example 600 */
      readonly expires_in_seconds: number;
      /** @example Verification code queued */
      readonly message: string;
      /** @example 60 */
      readonly resend_after_seconds: number;
    };
    readonly OAuthContactVerificationResponseDtoData: {
      /** Format: uuid */
      readonly challenge_id: string;
      /**
       * @example OAUTH_CONTACT_VERIFICATION_REQUIRED
       * @enum {string}
       */
      readonly error_code: OAuthContactVerificationResponseDtoError_code;
      /** @example 600 */
      readonly expires_in_seconds: number;
      /** @example 60 */
      readonly resend_after_seconds: number;
    };
    /**
     * @description Stable machine-readable error code when defined
     * @enum {string}
     */
    readonly OAuthErrorCode: OAuthErrorCode;
    readonly OAuthErrorResponseDto: {
      /** @example null */
      readonly data: Record<string, never> | null;
      /** @example Bad Request */
      readonly error: string | null;
      /**
       * @description Stable machine-readable error code when defined
       * @example OAUTH_TRANSACTION_INVALID
       */
      readonly error_code: components['schemas']['OAuthErrorCode'];
      readonly message: string | readonly string[];
      /** @example POST */
      readonly method: string;
      /** @example /api/auth/login */
      readonly path: string;
      /**
       * Format: uuid
       * @description Server-generated request correlation identifier
       */
      readonly request_id: string;
      /**
       * @description Bounded retry delay for retryable failures
       * @example 42
       */
      readonly retry_after_seconds?: number;
      /** @example 400 */
      readonly status_code: number;
      /**
       * Format: date-time
       * @example 2026-01-15T10:30:00.000Z
       */
      readonly timestamp: string;
    };
    readonly OrganizationAdministratorDto: {
      /** @example tunde@organization.example */
      readonly email: string;
      /** @example Tunde Adebayo */
      readonly full_name: string;
      /** @example a memorable patient passphrase */
      readonly password: string;
      /** @example +2348098765432 */
      readonly phone: string;
    };
    readonly OrganizationAdministratorResponseDto: {
      readonly email: string;
      readonly full_name: string;
      readonly id: string;
      /** @enum {string} */
      readonly membership_role: AuthMembershipResponseDtoRole;
      readonly phone: string;
      readonly user_id: string;
    };
    readonly OrganizationDetailsDto: {
      /** @example contact@organization.example */
      readonly contact_email: string;
      /** @example +2348012345678 */
      readonly contact_phone?: string;
      /** @example 12 Admiralty Way, Lekki, Lagos */
      readonly location: string;
      /** @example MedCheck Diagnostics */
      readonly name: string;
      /** @enum {string} */
      readonly organization_type: PathsApiOrganizationsOnboardingReviewApplicationsGetParametersQueryOrganization_type;
      /** @example RC-123456 */
      readonly registration_number: string;
    };
    readonly OrganizationDocumentChecklistDto: {
      readonly documents: readonly components['schemas']['OrganizationDocumentResponseDto'][];
      readonly is_complete: boolean;
      readonly missing_document_types: readonly OrganizationDocumentChecklistDtoMissing_document_types[];
    };
    readonly OrganizationDocumentDownloadDto: {
      readonly expires_in_seconds: number;
      readonly url: string;
    };
    readonly OrganizationDocumentResponseDto: {
      /** Format: date-time */
      readonly created_at: string;
      /** @enum {string} */
      readonly document_type: OrganizationDocumentChecklistDtoMissing_document_types;
      readonly file_size: number;
      readonly id: string;
      readonly mime_type: string;
      readonly original_filename: string;
      /** Format: date-time */
      readonly updated_at: string;
    };
    readonly OrganizationRegistrationDto: {
      /**
       * Format: email
       * @example operations@example.com
       */
      readonly contact_email: string;
      /** @example +10000000000 */
      readonly contact_phone?: string;
      /** @example Example location */
      readonly location: string;
      /** @example Example Organization */
      readonly name: string;
      /** @example EXAMPLE-001 */
      readonly registration_number: string;
    };
    readonly OrganizationResponseDto: {
      readonly contact_email: string;
      readonly contact_phone: string | null;
      /** Format: date-time */
      readonly created_at: string;
      readonly id: string;
      readonly is_active: boolean;
      readonly location: string;
      readonly name: string;
      /** @enum {string} */
      readonly organization_type: PathsApiOrganizationsOnboardingReviewApplicationsGetParametersQueryOrganization_type;
      readonly registration_number: string;
      readonly rejection_reason: string | null;
      /** @enum {string} */
      readonly verification_status: PathsApiOrganizationsOnboardingReviewApplicationsGetParametersQueryVerification_status;
    };
    readonly OrganizationReviewListResponseDto: {
      readonly applications: readonly components['schemas']['OrganizationResponseDto'][];
      readonly limit: number;
      readonly page: number;
      readonly total: number;
    };
    readonly OrganizationStatusHistoryResponseDto: {
      readonly changed_by_user_id: string;
      /** Format: date-time */
      readonly created_at: string;
      readonly id: string;
      /** @enum {string} */
      readonly new_status: PathsApiOrganizationsOnboardingReviewApplicationsGetParametersQueryVerification_status;
      readonly organization_id: string;
      /** @enum {string|null} */
      readonly previous_status: PathsApiOrganizationsOnboardingReviewApplicationsGetParametersQueryVerification_status;
      readonly reason: string | null;
    };
    readonly OrganizationStatusResponseDto: {
      readonly organization_id: string;
      readonly rejection_reason: string | null;
      /** Format: date-time */
      readonly updated_at: string;
      /** @enum {string} */
      readonly verification_status: PathsApiOrganizationsOnboardingReviewApplicationsGetParametersQueryVerification_status;
    };
    /** @description Password-enabled account; current password is required. */
    readonly PasswordEmailChangeRequest: {
      readonly candidate_email: string;
      /** @description Required for password-enabled accounts; passwordless Google accounts instead require a recently created session */
      readonly current_password: string;
    };
    /** @description Password-enabled account; current password is required. */
    readonly PasswordMfaEmailChangeRequest: {
      readonly candidate_email: string;
      /** @description Required for password-enabled accounts; passwordless Google accounts instead require a recently created session */
      readonly current_password: string;
      /** @description Required when MFA is enabled */
      readonly mfa_code: string;
    };
    /** @description patient registration. The server derives the organization type from intent. */
    readonly PatientSignupRequest: {
      /** @description Use privacy.version from GET /api/auth/registration/bootstrap; the current value can change. */
      readonly accepted_privacy_version: string;
      /** @description Use terms.version from GET /api/auth/registration/bootstrap; the current value can change. */
      readonly accepted_terms_version: string;
      /**
       * Format: email
       * @example person@example.com
       */
      readonly email: string;
      /** @example Example */
      readonly first_name: string;
      /** @enum {string} */
      readonly intent: GooglePatientSignupTransactionRequestIntent;
      /** @example Person */
      readonly last_name: string;
      /**
       * Format: password
       * @description 8+ Unicode characters, no composition rule, max 1024 UTF-8 bytes
       */
      readonly password: string;
    };
    /** @description pharmacy registration. The server derives the organization type from intent. */
    readonly PharmacySignupRequest: {
      /** @description Use privacy.version from GET /api/auth/registration/bootstrap; the current value can change. */
      readonly accepted_privacy_version: string;
      /** @description Use terms.version from GET /api/auth/registration/bootstrap; the current value can change. */
      readonly accepted_terms_version: string;
      /**
       * Format: email
       * @example person@example.com
       */
      readonly email: string;
      /** @example Example */
      readonly first_name: string;
      /** @enum {string} */
      readonly intent: PharmacySignupRequestIntent;
      /** @example Person */
      readonly last_name: string;
      readonly organization: components['schemas']['OrganizationRegistrationDto'];
      /**
       * Format: password
       * @description 8+ Unicode characters, no composition rule, max 1024 UTF-8 bytes
       */
      readonly password: string;
    };
    readonly ProfessionalActivityResponseDto: {
      readonly message: string;
      /** Format: date-time */
      readonly occurred_at: string;
      readonly title: string;
    };
    readonly ProfessionalAppointmentResponseDto: {
      readonly amount: number;
      readonly booking_date: string;
      readonly booking_time: string;
      readonly consultation_type: string;
      /** Format: date-time */
      readonly created_at: string;
      readonly id: string;
      readonly is_paid: boolean;
      readonly notes?: string;
      readonly patient_id: string;
      readonly patient_name: string;
      readonly professional_id: string;
      /** @enum {string} */
      readonly status: ProfessionalAppointmentResponseDtoStatus;
    };
    readonly ProfessionalAvailabilityResponseDto: {
      /**
       * Format: date-time
       * @example 2026-01-15T10:30:00.000Z
       */
      readonly created_at: string;
      /**
       * Format: date
       * @example 2026-07-15
       */
      readonly date: string;
      /** @example 09:30 */
      readonly end_time: string;
      /** @example 550e8400-e29b-41d4-a716-446655440000 */
      readonly id: string;
      /** @example true */
      readonly is_available: boolean;
      /** @example 550e8400-e29b-41d4-a716-446655440001 */
      readonly professional_id: string;
      /** @example 09:00 */
      readonly start_time: string;
      /**
       * @description IANA time zone the date and times of the slot are local to. Slots are recorded in the platform scheduling time zone.
       * @example Africa/Lagos
       */
      readonly time_zone: string;
      /**
       * Format: date-time
       * @example 2026-01-15T10:30:00.000Z
       */
      readonly updated_at: string;
    };
    readonly ProfessionalDashboardResponseDto: {
      readonly activities: readonly components['schemas']['ProfessionalActivityResponseDto'][];
      readonly appointment_requests: readonly components['schemas']['ProfessionalAppointmentResponseDto'][];
      readonly date: string;
      readonly next_appointment?:
        components['schemas']['ProfessionalAppointmentResponseDto'] | null;
      readonly profile: components['schemas']['ProfessionalMeProfileDto'];
      readonly setup: Record<string, never>;
      readonly stats: components['schemas']['ProfessionalDashboardStatsDto'];
      readonly todays_appointments: readonly components['schemas']['ProfessionalAppointmentResponseDto'][];
    };
    readonly ProfessionalDashboardStatsDto: {
      readonly completed_todays_appointments: number;
      readonly patient_growth_percent: number;
      readonly patients: number;
      readonly pending_appointments: number;
      readonly pending_appointments_tomorrow: number;
      readonly remaining_todays_appointments: number;
      readonly todays_appointments: number;
    };
    readonly ProfessionalDetailResponseDto: {
      readonly about?: string;
      readonly availabilities: readonly components['schemas']['GroupedAvailabilityDto'][];
      readonly consultation_fee: number;
      readonly consultation_type: string;
      readonly id: string;
      readonly image?: string;
      readonly is_available: boolean;
      readonly name: string;
      readonly rating: number;
      readonly speciality: string;
      readonly speciality_id: string;
      readonly total_reviews: number;
      readonly years_of_experience: number;
    };
    readonly ProfessionalMeProfileDto: {
      readonly about?: string;
      readonly consultation_fee: number;
      /** @enum {string} */
      readonly consultation_type: ConsultationType;
      /** Format: date-time */
      readonly created_at: string;
      readonly id: string;
      readonly image?: string;
      readonly is_available: boolean;
      readonly license_number?: string;
      readonly profile_setup_completed: boolean;
      readonly speciality: string;
      readonly speciality_id: string;
      /** Format: date-time */
      readonly updated_at: string;
      readonly user_id: string;
      /** @enum {string} */
      readonly verification_status: AuthProfessionalResponseDtoVerification_status;
      readonly years_of_experience: number;
    };
    readonly ProfessionalMeResponseDto: {
      readonly profile?:
        components['schemas']['ProfessionalMeProfileDto'] | null;
      readonly setup: components['schemas']['ProfessionalSetupStatusDto'];
      readonly user: components['schemas']['ProfessionalMeUserDto'];
    };
    readonly ProfessionalMeUserDto: {
      readonly email: string;
      readonly first_name: string;
      readonly id: string;
      readonly is_verified: boolean;
      readonly last_name: string;
      readonly phone?: string;
    };
    readonly ProfessionalPatientConsultationHistoryItemDto: {
      readonly amount: number;
      readonly booking_date: string;
      readonly booking_time: string;
      readonly consultation_label: string;
      readonly consultation_type: string;
      /** Format: date-time */
      readonly created_at: string;
      readonly date_day: string;
      readonly date_month_year: string;
      readonly description?: string | null;
      readonly id: string;
      readonly is_paid: boolean;
      readonly notes?: string;
      readonly patient_id: string;
      readonly patient_name: string;
      readonly professional_id: string;
      readonly schedule_label: string;
      /** @enum {string} */
      readonly status: ProfessionalAppointmentResponseDtoStatus;
      readonly time_label: string;
    };
    readonly ProfessionalPatientConsultationsResponseDto: {
      readonly meta: components['schemas']['ProfessionalPatientsPaginationMetaDto'];
      readonly profile: components['schemas']['ProfessionalPatientProfileDto'];
      readonly records: readonly components['schemas']['ProfessionalPatientConsultationHistoryItemDto'][];
      readonly summary: components['schemas']['ProfessionalPatientSummaryDto'];
    };
    readonly ProfessionalPatientDetailResponseDto: {
      readonly consultation_history: readonly components['schemas']['ProfessionalPatientConsultationHistoryItemDto'][];
      readonly lab_results: readonly components['schemas']['ProfessionalPatientLabResultDto'][];
      readonly medical_information: components['schemas']['ProfessionalPatientMedicalInformationDto'];
      readonly notes: readonly components['schemas']['ProfessionalPatientNoteResponseDto'][];
      readonly personal_information: components['schemas']['ProfessionalPatientPersonalInformationDto'];
      readonly profile: components['schemas']['ProfessionalPatientProfileDto'];
      readonly summary: components['schemas']['ProfessionalPatientSummaryDto'];
    };
    readonly ProfessionalPatientLabResultDto: {
      readonly id: string;
      readonly lab_name: string;
      readonly source: string;
      readonly status: string;
      readonly test_date: string;
      readonly test_type: string;
    };
    readonly ProfessionalPatientListItemDto: {
      readonly age?: number | null;
      readonly allergies: readonly string[];
      readonly blood_group?: string | null;
      readonly condition: string;
      readonly dob?: string | null;
      readonly email: string;
      readonly emergency_contact_name?: string | null;
      readonly emergency_contact_phone?: string | null;
      readonly first_name: string;
      readonly full_name: string;
      readonly gender?: string | null;
      readonly genotype?: string | null;
      readonly height_cm?: number | null;
      readonly id: string;
      readonly image?: string | null;
      readonly last_booking_id?: string | null;
      /** @enum {string|null} */
      readonly last_booking_status?: ProfessionalAppointmentResponseDtoStatus;
      readonly last_name: string;
      readonly last_visit_date?: string | null;
      readonly medical_conditions: readonly string[];
      readonly patient_reference: string;
      readonly phone?: string | null;
      /** Format: date-time */
      readonly registered_at?: string | null;
      readonly total_consultations: number;
      readonly weight_kg?: number | null;
    };
    readonly ProfessionalPatientMedicalInformationDto: {
      readonly allergies: readonly string[];
      readonly blood_group?: string | null;
      readonly genotype?: string | null;
      readonly height_cm?: number | null;
      readonly medical_conditions: readonly string[];
      readonly primary_allergy?: string | null;
      readonly primary_condition?: string | null;
      readonly weight_kg?: number | null;
    };
    readonly ProfessionalPatientNoteResponseDto: {
      readonly content: string;
      /** Format: date-time */
      readonly created_at: string;
      readonly date_label: string;
      readonly id: string;
      readonly patient_id: string;
      readonly professional_id: string;
      /** Format: date-time */
      readonly updated_at: string;
    };
    readonly ProfessionalPatientNotesResponseDto: {
      readonly meta: components['schemas']['ProfessionalPatientsPaginationMetaDto'];
      readonly profile: components['schemas']['ProfessionalPatientProfileDto'];
      readonly records: readonly components['schemas']['ProfessionalPatientNoteResponseDto'][];
      readonly summary: components['schemas']['ProfessionalPatientSummaryDto'];
    };
    readonly ProfessionalPatientPersonalInformationDto: {
      readonly dob?: string | null;
      readonly email: string;
      readonly full_name: string;
      readonly gender?: string | null;
      readonly patient_reference: string;
      /** Format: date-time */
      readonly registered_at?: string | null;
    };
    readonly ProfessionalPatientProfileDto: {
      readonly age?: number | null;
      readonly allergies: readonly string[];
      readonly blood_group?: string | null;
      readonly dob?: string | null;
      readonly email: string;
      readonly emergency_contact_name?: string | null;
      readonly emergency_contact_phone?: string | null;
      readonly first_name: string;
      readonly full_name: string;
      readonly gender?: string | null;
      readonly genotype?: string | null;
      readonly height_cm?: number | null;
      readonly id: string;
      readonly image?: string | null;
      readonly last_name: string;
      readonly medical_conditions: readonly string[];
      readonly patient_reference: string;
      readonly phone?: string | null;
      /** Format: date-time */
      readonly registered_at?: string | null;
      readonly weight_kg?: number | null;
    };
    readonly ProfessionalPatientRecordsResponseDto: {
      readonly meta: components['schemas']['ProfessionalPatientsPaginationMetaDto'];
      readonly records: readonly components['schemas']['ProfessionalPatientListItemDto'][];
    };
    readonly ProfessionalPatientsPaginationMetaDto: {
      readonly has_next: boolean;
      readonly has_previous: boolean;
      readonly limit: number;
      readonly page: number;
      readonly showing: number;
      readonly total: number;
      readonly total_pages: number;
    };
    readonly ProfessionalPatientSummaryDto: {
      readonly completed_consultations: number;
      readonly last_visit_date?: string | null;
      readonly total_consultations: number;
      readonly total_notes: number;
      readonly upcoming_appointments: number;
    };
    readonly ProfessionalResponseDto: {
      readonly about?: string;
      readonly consultation_fee: number;
      readonly consultation_type: string;
      readonly id: string;
      readonly image?: string;
      readonly is_available: boolean;
      readonly name: string;
      readonly rating: number;
      readonly speciality: string;
      readonly speciality_id: string;
      readonly total_reviews: number;
      readonly years_of_experience: number;
    };
    readonly ProfessionalSetupStatusDto: {
      readonly add_description: boolean;
      readonly add_profile_photo: boolean;
      readonly completed: boolean;
      readonly set_availability: boolean;
      readonly verified: boolean;
    };
    /** @description Independent professional signup. Organization membership is acquired later. */
    readonly ProfessionalSignupRequest: {
      /** @description Use privacy.version from GET /api/auth/registration/bootstrap; the current value can change. */
      readonly accepted_privacy_version: string;
      /** @description Use terms.version from GET /api/auth/registration/bootstrap; the current value can change. */
      readonly accepted_terms_version: string;
      /**
       * Format: email
       * @example person@example.com
       */
      readonly email: string;
      /** @example Example */
      readonly first_name: string;
      /** @enum {string} */
      readonly intent: GoogleProfessionalSignupTransactionRequestIntent;
      /** @example Person */
      readonly last_name: string;
      /**
       * Format: password
       * @description 8+ Unicode characters, no composition rule, max 1024 UTF-8 bytes
       */
      readonly password: string;
    };
    readonly ProfessionalVerificationDocumentDownloadDto: {
      /** @example 300 */
      readonly expires_in_seconds: number;
      /** @example https://signed-url.example.com/document */
      readonly url: string;
    };
    readonly ProfessionalVerificationDocumentResponseDto: {
      /**
       * Format: date-time
       * @example 2026-07-15T10:30:00.000Z
       */
      readonly created_at: string;
      /**
       * @example professional_license
       * @enum {string}
       */
      readonly document_type: PathsApiProfessionalsProfessionalIdVerificationDocumentsDocumentTypeDownloadGetParametersPathDocumentType;
      /** @example 1048576 */
      readonly file_size: number;
      /** @example 550e8400-e29b-41d4-a716-446655440000 */
      readonly id: string;
      /** @example application/pdf */
      readonly mime_type: string;
      /** @example license.pdf */
      readonly original_filename: string;
      /**
       * Format: date-time
       * @example 2026-07-15T10:30:00.000Z
       */
      readonly updated_at: string;
    };
    readonly ProfessionalVerificationDocumentsStatusDto: {
      readonly documents: readonly components['schemas']['ProfessionalVerificationDocumentResponseDto'][];
      /** @example false */
      readonly is_complete: boolean;
      /**
       * @example [
       *       "government_id"
       *     ]
       */
      readonly missing_document_types: readonly PathsApiProfessionalsProfessionalIdVerificationDocumentsDocumentTypeDownloadGetParametersPathDocumentType[];
    };
    readonly ProfessionalVerificationStatusHistoryResponseDto: {
      /** @example 550e8400-e29b-41d4-a716-446655440000 */
      readonly changed_by_user_id: string;
      /**
       * Format: date-time
       * @example 2026-07-15T10:30:00.000Z
       */
      readonly created_at: string;
      /** @example 550e8400-e29b-41d4-a716-446655440000 */
      readonly id: string;
      /**
       * @example verified
       * @enum {string}
       */
      readonly new_status: AuthProfessionalResponseDtoVerification_status;
      /**
       * @example pending
       * @enum {string|null}
       */
      readonly previous_status: AuthProfessionalResponseDtoVerification_status;
      /** @example null */
      readonly reason: string | null;
    };
    readonly ProfessionalVerificationStatusResponseDto: {
      /** @example true */
      readonly documents_complete: boolean;
      /** @example 550e8400-e29b-41d4-a716-446655440000 */
      readonly professional_id: string;
      /**
       * @example pending
       * @enum {string}
       */
      readonly verification_status: AuthProfessionalResponseDtoVerification_status;
    };
    readonly ProfilePhotoDownloadDto: {
      readonly expires_in_seconds: number;
      /** Format: uri */
      readonly url: string;
    };
    readonly ProfilePhotoRemovalDto: {
      /** @enum {string} */
      readonly cleanup_status: ProfilePhotoRemovalDtoCleanup_status;
    };
    readonly ProfilePhotoResponseDto: {
      readonly byte_size: number;
      readonly cleanup_pending: boolean;
      /** @enum {string} */
      readonly content_type: ProfilePhotoResponseDtoContent_type;
      readonly height: number;
      /** Format: date-time */
      readonly updated_at: string;
      readonly width: number;
    };
    readonly PublicAvailabilityDayDto: {
      /**
       * Format: date
       * @description Calendar date the slots start on, local to the `time_zone` of each slot
       * @example 2026-01-15
       */
      readonly date: string;
      /** @description Slots of the day, earliest first */
      readonly slots: readonly components['schemas']['PublicAvailabilitySlotDto'][];
    };
    /** @description One period a professional offers. `date`, `start_time`, and `end_time` are local to `time_zone`; `starts_at` and `ends_at` are the same period as instants. */
    readonly PublicAvailabilitySlotDto: {
      /**
       * @description Local end time in `time_zone`. A value that is not after `start_time` falls on the following day.
       * @example 09:30:00
       */
      readonly end_time: string;
      /**
       * Format: date-time
       * @description Instant the slot ends, in UTC
       * @example 2026-01-15T08:30:00.000Z
       */
      readonly ends_at: string;
      /**
       * Format: uuid
       * @description Identifier of the slot. Knowing it reserves nothing; booking creation checks the slot again.
       */
      readonly id: string;
      /**
       * @description Local start time on the day, in `time_zone`
       * @example 09:00:00
       */
      readonly start_time: string;
      /**
       * Format: date-time
       * @description Instant the slot starts, in UTC
       * @example 2026-01-15T08:00:00.000Z
       */
      readonly starts_at: string;
      /**
       * @description IANA time zone name that `date`, `start_time`, and `end_time` are local to. It is stored with the slot and never taken from the server.
       * @example Africa/Lagos
       */
      readonly time_zone: string;
    };
    readonly PublicDiscoveryContractDto: {
      readonly consultation_types: readonly components['schemas']['ConsultationType'][];
      readonly max_availability_range_days: number;
      readonly max_availability_slots: number;
      readonly pagination: components['schemas']['PublicDiscoveryPaginationContractDto'];
      readonly professional_sort: components['schemas']['PublicDiscoveryProfessionalSortContractDto'];
      readonly search: components['schemas']['PublicDiscoverySearchContractDto'];
    };
    readonly PublicDiscoveryPaginationContractDto: {
      readonly default_limit: number;
      readonly max_limit: number;
      readonly max_page: number;
    };
    readonly PublicDiscoveryProfessionalSortContractDto: {
      readonly default_field: components['schemas']['PublicProfessionalSortField'];
      readonly default_order: components['schemas']['PublicSortOrder'];
      readonly fields: readonly components['schemas']['PublicProfessionalSortField'][];
      readonly orders: readonly components['schemas']['PublicSortOrder'][];
    };
    readonly PublicDiscoverySearchContractDto: {
      readonly max_length: number;
      readonly min_length: number;
    };
    readonly PublicPaginationMetaDto: {
      readonly has_next: boolean;
      readonly has_previous: boolean;
      readonly limit: number;
      readonly page: number;
      readonly total: number;
      readonly total_pages: number;
    };
    /** @description One page of the slots one professional offered when the response was produced. It is information, not a reservation: a slot can be taken at any moment after `as_of`, and booking creation revalidates and reserves a slot atomically and can still refuse it. */
    readonly PublicProfessionalAvailabilityDto: {
      /**
       * Format: date-time
       * @description Instant the slots were read, in UTC. Every returned slot started after it and was neither withdrawn nor occupied by a booking at that instant.
       * @example 2026-01-14T10:30:00.000Z
       */
      readonly as_of: string;
      /** @description Days of this page that have at least one slot, ordered by date. Slots within a day are ordered by starts_at. A day without slots is absent. */
      readonly days: readonly components['schemas']['PublicAvailabilityDayDto'][];
      /**
       * Format: date
       * @description First calendar date of the range that was read
       * @example 2026-01-15
       */
      readonly from: string;
      /** @description True when the range holds slots after this page. Equivalent to next_cursor not being null. */
      readonly has_more: boolean;
      /**
       * @description Opaque value to send as cursor, with the same from and to, to read the slots after this page; null on the last page. Pages follow the order of starts_at and then id, so every slot of the range is returned exactly once across pages.
       * @example null
       */
      readonly next_cursor: string | null;
      /**
       * Format: date
       * @description Last calendar date of the range that was read
       * @example 2026-01-21
       */
      readonly to: string;
    };
    readonly PublicProfessionalDetailDto: {
      /**
       * @description Biography as plain text; never HTML, so render it as text. Published as written, or null when the stored text is absent, too long, or contains markup.
       * @example Consultant cardiologist with ten years of clinical practice.
       */
      readonly about: string | null;
      /** @example 5000 */
      readonly consultation_fee: number;
      /** @enum {string} */
      readonly consultation_type: ConsultationType;
      /** Format: uuid */
      readonly id: string;
      /**
       * Format: uri
       * @description Absolute HTTPS image address, when one is published
       */
      readonly image: string | null;
      readonly is_available: boolean;
      /**
       * @description Display name as plain text on one line; never HTML
       * @example Ada Obi
       */
      readonly name: string;
      /**
       * @description Average of the review ratings, rounded to two decimal places; 0 when there are no reviews
       * @example 4.5
       */
      readonly rating: number;
      readonly speciality: components['schemas']['PublicProfessionalSpecialityDto'];
      /**
       * @description Number of reviews the rating is the average of
       * @example 12
       */
      readonly total_reviews: number;
      /** @example 8 */
      readonly years_of_experience: number;
    };
    readonly PublicProfessionalDirectoryDto: {
      readonly items: readonly components['schemas']['PublicProfessionalSummaryDto'][];
      readonly meta: components['schemas']['PublicPaginationMetaDto'];
    };
    /** @enum {string} */
    readonly PublicProfessionalSortField: PublicProfessionalSortField;
    readonly PublicProfessionalSpecialityDto: {
      /** Format: uuid */
      readonly id: string;
      /**
       * @description Plain text on one line; never HTML
       * @example Cardiology
       */
      readonly name: string;
    };
    readonly PublicProfessionalSummaryDto: {
      /** @example 5000 */
      readonly consultation_fee: number;
      /** @enum {string} */
      readonly consultation_type: ConsultationType;
      /** Format: uuid */
      readonly id: string;
      /**
       * Format: uri
       * @description Absolute HTTPS image address, when one is published
       */
      readonly image: string | null;
      readonly is_available: boolean;
      /**
       * @description Display name as plain text on one line; never HTML
       * @example Ada Obi
       */
      readonly name: string;
      /**
       * @description Average of the review ratings, rounded to two decimal places; 0 when there are no reviews
       * @example 4.5
       */
      readonly rating: number;
      readonly speciality: components['schemas']['PublicProfessionalSpecialityDto'];
      /**
       * @description Number of reviews the rating is the average of
       * @example 12
       */
      readonly total_reviews: number;
      /** @example 8 */
      readonly years_of_experience: number;
    };
    /** @enum {string} */
    readonly PublicSortOrder: PathsApiProfessionalsMePatientsGetParametersQuerySort_order;
    readonly PublicSpecialityCatalogueDto: {
      readonly items: readonly components['schemas']['PublicSpecialityDto'][];
      readonly meta: components['schemas']['PublicPaginationMetaDto'];
    };
    readonly PublicSpecialityDto: {
      /** @description Plain text; never HTML. Null when the stored text is absent, too long, or contains markup. */
      readonly description: string | null;
      /**
       * @description Asset identifier the consumer maps to an icon it bundles. Never an address, file path, or storage key; a stored value outside this format is returned as null.
       * @example general-doctor
       */
      readonly icon: string | null;
      /** Format: uuid */
      readonly id: string;
      /**
       * @description Plain text on one line; never HTML
       * @example Cardiology
       */
      readonly name: string;
    };
    /** @description Passwordless Google account; session must have been created within the last ten minutes. */
    readonly RecentOAuthEmailChangeRequest: {
      readonly candidate_email: string;
    };
    /** @description Passwordless Google account; session must have been created within the last ten minutes. */
    readonly RecentOAuthMfaEmailChangeRequest: {
      readonly candidate_email: string;
      /** @description Required when MFA is enabled */
      readonly mfa_code: string;
    };
    readonly RefreshTokenDto: {
      /** @description Opaque refresh credential */
      readonly refresh_token: string;
    };
    readonly RefreshTokenResponseDto: {
      /** @description JWT access token with 15 minutes expiration */
      readonly access_token: string;
      /** @description Server-resolved account, persona, membership, verification, and capability context */
      readonly account_context: components['schemas']['AuthContextResponseDto'];
      /** @example token refresh successful */
      readonly message: string;
      /** @description Opaque, rotating refresh credential */
      readonly refresh_token: string;
      /** Format: date-time */
      readonly session_expires_at: string;
      /** @example 550e8400-e29b-41d4-a716-446655440000 */
      readonly session_id: string;
    };
    readonly RefreshTokenResponseDtoData: {
      /** @description JWT access token with 15 minutes expiration */
      readonly access_token: string;
      /** @description Server-resolved account, persona, membership, verification, and capability context */
      readonly account_context: components['schemas']['AuthContextResponseDto'];
      /** @description Opaque, rotating refresh credential */
      readonly refresh_token: string;
      /** Format: date-time */
      readonly session_expires_at: string;
      /** @example 550e8400-e29b-41d4-a716-446655440000 */
      readonly session_id: string;
    };
    readonly RegistrationBootstrapDto: {
      readonly intents: readonly components['schemas']['RegistrationBootstrapIntentDto'][];
      readonly privacy: components['schemas']['RegistrationBootstrapLegalDocumentDto'];
      readonly terms: components['schemas']['RegistrationBootstrapLegalDocumentDto'];
    };
    readonly RegistrationBootstrapIntentDto: {
      /** @description Closed self-service account type that determines persona or organization type. */
      readonly intent: components['schemas']['SignupIntent'];
      /** @example Patient */
      readonly label: string;
    };
    readonly RegistrationBootstrapLegalDocumentDto: {
      readonly document_type: components['schemas']['LegalDocumentType'];
      /** @description Current configured legal-document version. Copy this value into the matching signup or OAuth signup field. */
      readonly version: string;
    };
    readonly RegistrationPendingResponseDto: {
      /** Format: uuid */
      readonly challenge_id: string;
      /** @example a***@example.com */
      readonly delivery_target: string;
      /** @example 600 */
      readonly expires_in_seconds: number;
      /** @example Verification code queued */
      readonly message: string;
      /** @example 60 */
      readonly resend_after_seconds: number;
    };
    readonly RegistrationPendingResponseDtoData: {
      /** Format: uuid */
      readonly challenge_id: string;
      /** @example a***@example.com */
      readonly delivery_target: string;
      /** @example 600 */
      readonly expires_in_seconds: number;
      /** @example 60 */
      readonly resend_after_seconds: number;
    };
    readonly RejectLaboratoryVerificationDto: {
      /** @example The accreditation certificate is not readable. */
      readonly reason: string;
    };
    readonly RejectOrganizationDto: {
      readonly reason: string;
    };
    readonly RejectProfessionalVerificationDto: {
      /** @example The submitted license number could not be verified. */
      readonly reason: string;
    };
    readonly ResendAuthChallengeDto: {
      /**
       * Format: uuid
       * @description Opaque challenge ID returned by the current auth flow
       */
      readonly challenge_id: string;
    };
    readonly ResetPasswordDto: {
      /**
       * Format: uuid
       * @description Purpose-bound recovery challenge ID from the recovery email
       */
      readonly challenge_id: string;
      /**
       * @description 6-digit recovery code
       * @example 123456
       */
      readonly code: string;
      /**
       * @description New password: 8+ Unicode characters, max 1024 UTF-8 bytes
       * @example a memorable patient passphrase
       */
      readonly newPassword: string;
    };
    readonly ReviewResponseDto: {
      readonly booking_id?: string;
      readonly comment?: string;
      /** Format: date-time */
      readonly created_at: string;
      readonly id: string;
      readonly professional_id: string;
      readonly rating: number;
      readonly reviewer_id: string;
    };
    readonly RevokeOwnedSessionDto: {
      /** Format: uuid */
      readonly session_id: string;
    };
    readonly SendChatMessageResponseDto: {
      /** @example Common flu symptoms include fever, cough, body aches, and fatigue. */
      readonly ai: string;
      /** @example 550e8400-e29b-41d4-a716-446655440000 */
      readonly chatId: string;
    };
    readonly SendMessageDto: {
      /**
       * @description Existing chat session ID. Omit this to start a new chat.
       * @example 7f0c53b4-57c4-4e53-8c3f-d3e9cf6fe5de
       */
      readonly chatId?: string;
      /**
       * @description Message content
       * @example Hello, AI!
       */
      readonly content: string;
    };
    readonly SessionMetadataDto: {
      /** Format: date-time */
      readonly created_at: string;
      /** Format: date-time */
      readonly expires_at: string;
      /** Format: date-time */
      readonly last_used_at: string | null;
      /** Format: uuid */
      readonly session_id: string;
    };
    readonly SetLaboratoryOperatingHourDto: {
      /**
       * @description Required in HH:mm format when the laboratory is open
       * @example 18:00
       */
      readonly closes_at?: string | null;
      /**
       * @example monday
       * @enum {string}
       */
      readonly day_of_week: LaboratoryOperatingHourResponseDtoDay_of_week;
      /** @example false */
      readonly is_closed: boolean;
      /**
       * @description Required in HH:mm format when the laboratory is open
       * @example 08:00
       */
      readonly opens_at?: string | null;
    };
    readonly SetLaboratoryOperatingHoursDto: {
      readonly hours: readonly components['schemas']['SetLaboratoryOperatingHourDto'][];
    };
    readonly SetupOrganizationDto: {
      readonly administrator: components['schemas']['OrganizationAdministratorDto'];
      readonly organization: components['schemas']['OrganizationDetailsDto'];
    };
    readonly SetupOrganizationResponseDto: {
      readonly administrator: components['schemas']['OrganizationAdministratorResponseDto'];
      readonly message: string;
      readonly organization: components['schemas']['OrganizationResponseDto'];
    };
    readonly SetupOrganizationResponseDtoData: {
      readonly administrator: components['schemas']['OrganizationAdministratorResponseDto'];
      readonly organization: components['schemas']['OrganizationResponseDto'];
    };
    /**
     * @description Closed self-service account type that determines persona or organization type.
     * @enum {string}
     */
    readonly SignupIntent: SignupIntent;
    readonly SpecialityResponseDto: {
      /** Format: date-time */
      readonly created_at: string;
      readonly description?: string;
      readonly icon?: string;
      readonly id: string;
      readonly is_active: boolean;
      readonly name: string;
      /** Format: date-time */
      readonly updated_at: string;
    };
    readonly StartGoogleLinkDto: {
      /** @description Exact allowlisted Google OAuth client ID */
      readonly audience: string;
      /** @enum {string} */
      readonly consumer: GooglePatientSignupTransactionRequestConsumer;
    };
    readonly UpdateLaboratoryTestDto: {
      /** @example true */
      readonly is_active?: boolean;
      /** @example Full Blood Count */
      readonly name?: string;
      /** @example 15000 */
      readonly price?: number;
      /**
       * @description Expected turnaround time in minutes
       * @example 1440
       */
      readonly turnaround_time_minutes?: number;
    };
    readonly UpdatePatientPersonalProfileDto: {
      readonly address?: string | null;
      readonly country?: string | null;
      /** Format: date */
      readonly dob?: string | null;
      readonly first_name?: string;
      /** @enum {string|null} */
      readonly gender?: UpdatePatientPersonalProfileDtoGender;
      readonly last_name?: string;
      readonly middle_name?: string | null;
    };
    readonly UpdateProfessionalDto: {
      /** @example Experienced general practitioner. */
      readonly about?: string;
      /** @example 5000 */
      readonly consultation_fee?: number;
      /**
       * @default both
       * @enum {string}
       */
      readonly consultation_type: ConsultationType;
      readonly image?: string;
      readonly is_active?: boolean;
      readonly is_available?: boolean;
      /** @example MDCN-123456 */
      readonly license_number?: string;
      /**
       * @default pending
       * @enum {string}
       */
      readonly verification_status: AuthProfessionalResponseDtoVerification_status;
      /** @example 8 */
      readonly years_of_experience?: number;
    };
    readonly UpdateProfessionalPatientNoteDto: {
      /** @example Patient reports recurring headaches in the evenings. Advised hydration and reduced screen time. */
      readonly content?: string;
    };
    readonly UpdateProfessionalPersonalProfileDto: {
      readonly country?: string | null;
      /** Format: date */
      readonly dob?: string | null;
      readonly first_name?: string;
      /** @enum {string|null} */
      readonly gender?: UpdatePatientPersonalProfileDtoGender;
      readonly last_name?: string;
      readonly middle_name?: string | null;
    };
    readonly UpdateSpecialityDto: {
      /** @example General medical consultations */
      readonly description?: string;
      /** @example stethoscope.png */
      readonly icon?: string;
      readonly is_active?: boolean;
      /** @example General Doctor */
      readonly name?: string;
    };
    readonly UpsertProfessionalProfileDto: {
      /** @example Experienced general practitioner focused on family medicine and preventive care. */
      readonly about?: string;
      /** @example 5000 */
      readonly consultation_fee?: number;
      /**
       * @example video
       * @enum {string}
       */
      readonly consultation_type: ConsultationType;
      /** @example https://cdn.example.com/me.jpg */
      readonly image?: string;
      /** @example MDCN-123456 */
      readonly license_number: string;
      /** @example 123e4567-e89b-12d3-a456-426614174001 */
      readonly speciality_id: string;
      /** @example 8 */
      readonly years_of_experience: number;
    };
    readonly VerifyAuthChallengeDto: {
      /** Format: uuid */
      readonly challenge_id: string;
      /** @example 123456 */
      readonly code: string;
    };
    readonly VerifyMfaLoginDto: {
      /** Format: uuid */
      readonly challenge_id: string;
      readonly code: string;
    };
    readonly VerifySignupDto: {
      /**
       * Format: uuid
       * @description Purpose-bound contact verification challenge ID
       */
      readonly challenge_id: string;
      /**
       * @description 6-digit verification code
       * @example 123456
       */
      readonly code: string;
    };
    readonly VerifySignupResponseDto: {
      /** @description JWT access token with 15 minutes expiration */
      readonly access_token: string;
      /** @description Server-resolved account, persona, membership, verification, and capability context */
      readonly account_context: components['schemas']['AuthContextResponseDto'];
      /** @example account verified */
      readonly message: string;
      /** @description Opaque, rotating refresh credential */
      readonly refresh_token: string;
      /** Format: date-time */
      readonly session_expires_at: string;
      /** @example 550e8400-e29b-41d4-a716-446655440000 */
      readonly session_id: string;
    };
    readonly VerifySignupResponseDtoData: {
      /** @description JWT access token with 15 minutes expiration */
      readonly access_token: string;
      /** @description Server-resolved account, persona, membership, verification, and capability context */
      readonly account_context: components['schemas']['AuthContextResponseDto'];
      /** @description Opaque, rotating refresh credential */
      readonly refresh_token: string;
      /** Format: date-time */
      readonly session_expires_at: string;
      /** @example 550e8400-e29b-41d4-a716-446655440000 */
      readonly session_id: string;
    };
  };
  responses: never;
  parameters: never;
  requestBodies: never;
  headers: never;
  pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
  readonly TwoFactorAuthController_confirm: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['ConfirmMfaDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['MfaRecoveryCodesResponseDtoData'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly TwoFactorAuthController_disable: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['ChangeMfaDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            /** @example null */
            readonly data: Record<string, never> | null;
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description MFA is required for the current privileged account. */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly TwoFactorAuthController_enable2fa: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** @description First enrollment requires the current password. Re-enrollment of an active factor also requires current_code, a fresh six-digit TOTP code. Recovery codes are accepted only for login MFA continuation. */
    readonly requestBody: {
      readonly content: {
        readonly 'application/json':
          | components['schemas']['FirstMfaEnrollmentRequest']
          | components['schemas']['MfaReenrollmentRequest'];
      };
    };
    readonly responses: {
      /** @description Returns a pending secret and QR code for confirmation */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['EnableTwoFactorAuthDataDto'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description A valid access token is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly TwoFactorAuthController_regenerate: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['ChangeMfaDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['MfaRecoveryCodesResponseDtoData'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly BrowserSessionController_verifyMfaLogin: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        /** @description Required on the HTTP request and set automatically by browsers. It must be an exact configured allowed web origin; null and wildcard origins are rejected. Browser JavaScript cannot set this header manually. */
        readonly Origin: string;
        readonly 'X-OHealth-Client': PathsApiAuthBrowserLoginMfaVerifyPostParametersHeaderXOHealthClient;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['VerifyMfaLoginDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['BrowserSessionResponseDtoData'];
          };
        };
      };
      /**
       * @description Malformed or forbidden browser credential transport
       *
       *     Challenge or request is invalid
       */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json':
            | (components['schemas']['ApiErrorResponseDto'] & unknown)
            | components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Origin or browser header rejected */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description A browser request with a body must use application/json */
      readonly 415: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Browser session transport is disabled */
      readonly 503: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly BrowserSessionController_verifyLogin: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        /** @description Required on the HTTP request and set automatically by browsers. It must be an exact configured allowed web origin; null and wildcard origins are rejected. Browser JavaScript cannot set this header manually. */
        readonly Origin: string;
        readonly 'X-OHealth-Client': PathsApiAuthBrowserLoginMfaVerifyPostParametersHeaderXOHealthClient;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['VerifyAuthChallengeDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data:
              | components['schemas']['BrowserSessionResponseDtoData']
              | components['schemas']['MfaChallengeResponseDtoData'];
          };
        };
      };
      /** @description Malformed or forbidden browser credential transport */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json':
            | (components['schemas']['ApiErrorResponseDto'] & unknown)
            | components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Origin or browser header rejected */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description A browser request with a body must use application/json */
      readonly 415: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Browser session transport is disabled */
      readonly 503: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly BrowserSessionController_logout: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        /** @description Required on the HTTP request and set automatically by browsers. It must be an exact configured allowed web origin; null and wildcard origins are rejected. Browser JavaScript cannot set this header manually. */
        readonly Origin: string;
        readonly 'X-OHealth-Client': PathsApiAuthBrowserLoginMfaVerifyPostParametersHeaderXOHealthClient;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Browser session revoked */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            /** @example null */
            readonly data: Record<string, never> | null;
          };
        };
      };
      /** @description Malformed or forbidden browser credential transport */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Refresh cookie is invalid */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Origin or browser header rejected */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description A browser request with a body must use application/json */
      readonly 415: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Browser session transport is disabled */
      readonly 503: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly BrowserSessionController_completeGoogle: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        /** @description Required on the HTTP request and set automatically by browsers. It must be an exact configured allowed web origin; null and wildcard origins are rejected. Browser JavaScript cannot set this header manually. */
        readonly Origin: string;
        readonly 'X-OHealth-Client': PathsApiAuthBrowserLoginMfaVerifyPostParametersHeaderXOHealthClient;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['CompleteGoogleOAuthDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data:
              | components['schemas']['BrowserSessionResponseDtoData']
              | (Record<string, never> | null)
              | components['schemas']['MfaChallengeResponseDtoData'];
          };
        };
      };
      readonly 202: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['OAuthContactVerificationResponseDtoData'];
          };
        };
      };
      /** @description Malformed or forbidden browser credential transport */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json':
            | (components['schemas']['ApiErrorResponseDto'] & unknown)
            | components['schemas']['OAuthErrorResponseDto'];
        };
      };
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['OAuthErrorResponseDto'];
        };
      };
      /** @description Origin or browser header rejected */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['OAuthErrorResponseDto'];
        };
      };
      /** @description A browser request with a body must use application/json */
      readonly 415: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Browser session transport is disabled */
      readonly 503: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['OAuthErrorResponseDto'];
        };
      };
    };
  };
  readonly BrowserSessionController_refresh: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        /** @description Required on the HTTP request and set automatically by browsers. It must be an exact configured allowed web origin; null and wildcard origins are rejected. Browser JavaScript cannot set this header manually. */
        readonly Origin: string;
        readonly 'X-OHealth-Client': PathsApiAuthBrowserLoginMfaVerifyPostParametersHeaderXOHealthClient;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['BrowserSessionResponseDtoData'];
          };
        };
      };
      /** @description Malformed or forbidden browser credential transport */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Refresh cookie is invalid, expired, replayed, or revoked */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Origin or browser header rejected */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description A browser request with a body must use application/json */
      readonly 415: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Browser session transport is disabled */
      readonly 503: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly BrowserSessionController_verifySignup: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        /** @description Required on the HTTP request and set automatically by browsers. It must be an exact configured allowed web origin; null and wildcard origins are rejected. Browser JavaScript cannot set this header manually. */
        readonly Origin: string;
        readonly 'X-OHealth-Client': PathsApiAuthBrowserLoginMfaVerifyPostParametersHeaderXOHealthClient;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['VerifySignupDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['BrowserSessionResponseDtoData'];
          };
        };
      };
      /**
       * @description Malformed or forbidden browser credential transport
       *
       *     Challenge or request is invalid
       */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json':
            | (components['schemas']['ApiErrorResponseDto'] & unknown)
            | components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Origin or browser header rejected */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description A browser request with a body must use application/json */
      readonly 415: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Browser session transport is disabled */
      readonly 503: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_changePassword: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['ChangePasswordDto'];
      };
    };
    readonly responses: {
      /** @description password changed */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ChangePasswordResponseDtoData'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description The new password must differ from the current password. */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_forgotPassword: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['ForgotPasswordDto'];
      };
    };
    readonly responses: {
      readonly 202: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            /** @example null */
            readonly data: Record<string, never> | null;
          };
        };
      };
      /** @description Email validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 503: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_resendRecovery: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['ResendAuthChallengeDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['AuthChallengeContinuationDtoData'];
          };
        };
      };
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json':
            | (components['schemas']['ApiErrorResponseDto'] & unknown)
            | components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 503: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_login: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['LoginDto'];
      };
    };
    readonly responses: {
      /** @description Password accepted and login verification queued */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['LoginChallengeResponseDtoData'];
          };
        };
      };
      /** @description validation error */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description invalid credentials */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 503: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_verifyMfaLogin: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['VerifyMfaLoginDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['LoginResponseDtoData'];
          };
        };
      };
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json':
            | (components['schemas']['ApiErrorResponseDto'] & unknown)
            | components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_resendLogin: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['ResendAuthChallengeDto'];
      };
    };
    readonly responses: {
      /** @description Generic queued response */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['LoginChallengeResponseDtoData'];
          };
        };
      };
      /** @description validation error */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json':
            | (components['schemas']['ApiErrorResponseDto'] & unknown)
            | components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 503: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_verifyLogin: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['VerifyAuthChallengeDto'];
      };
    };
    readonly responses: {
      /** @description login success */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data:
              | components['schemas']['LoginResponseDtoData']
              | components['schemas']['MfaChallengeResponseDtoData'];
          };
        };
      };
      /** @description Invalid or expired authentication challenge */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json':
            | (components['schemas']['ApiErrorResponseDto'] & unknown)
            | components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_logout: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['LogoutDto'];
      };
    };
    readonly responses: {
      /** @description logout success */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            /** @example null */
            readonly data: Record<string, never> | null;
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description token invalid */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_getProfile: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description profile retrieved */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['AuthMeResponseDto'];
          };
        };
      };
      /** @description unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_updateProfile: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['UpdatePatientPersonalProfileDto'];
      };
    };
    readonly responses: {
      /** @description profile updated */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['AuthMeResponseDto'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly EmailChangeController_confirm: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['ConfirmEmailChangeDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['EmailChangeCommittedDto'];
          };
        };
      };
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json':
            | (components['schemas']['ApiErrorResponseDto'] & unknown)
            | components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly EmailChangeController_begin: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** @description Password-enabled accounts require current_password. Passwordless Google accounts require a session created within ten minutes. When MFA is enabled, mfa_code is additionally required and accepts a six-digit TOTP code. Confirmation revokes all sessions. */
    readonly requestBody: {
      readonly content: {
        readonly 'application/json':
          | components['schemas']['PasswordEmailChangeRequest']
          | components['schemas']['PasswordMfaEmailChangeRequest']
          | components['schemas']['RecentOAuthEmailChangeRequest']
          | components['schemas']['RecentOAuthMfaEmailChangeRequest'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['EmailChangeChallengeDto'];
          };
        };
      };
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json':
            | (components['schemas']['ApiErrorResponseDto'] & unknown)
            | components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Missing or invalid session, failed reauthentication, or missing/invalid MFA proof */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json':
            | (components['schemas']['ApiErrorResponseDto'] & unknown)
            | components['schemas']['EmailChangeStepUpErrorResponseDto'];
        };
      };
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 503: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
    };
  };
  readonly EmailChangeController_resend: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['EmailChangeHandleDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['EmailChangeChallengeDto'];
          };
        };
      };
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json':
            | (components['schemas']['ApiErrorResponseDto'] & unknown)
            | components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 503: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_updateProfessionalProfile: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['UpdateProfessionalPersonalProfileDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['AuthMeResponseDto'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Active professional persona required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfilePhotoController_get: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfilePhotoDownloadDto'];
          };
        };
      };
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description No canonical profile photo exists */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfilePhotoController_upload: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'multipart/form-data': {
          /**
           * Format: binary
           * @description Maximum size: 5242880 bytes. Accepted MIME types: image/jpeg, image/png, image/webp.
           */
          readonly file: string;
        };
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfilePhotoResponseDto'];
          };
        };
      };
      /** @description Invalid or malformed image */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description An active patient or professional persona is required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Upload reservation expired */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 413: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfilePhotoController_remove: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 202: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfilePhotoRemovalDto'];
          };
        };
      };
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly OAuthController_complete: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['CompleteGoogleOAuthDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data:
              | components['schemas']['LoginResponseDtoData']
              | components['schemas']['MfaChallengeResponseDtoData'];
          };
        };
      };
      readonly 202: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['OAuthContactVerificationResponseDtoData'];
          };
        };
      };
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json':
            | (components['schemas']['ApiErrorResponseDto'] & unknown)
            | components['schemas']['OAuthErrorResponseDto'];
        };
      };
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['OAuthErrorResponseDto'];
        };
      };
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['OAuthErrorResponseDto'];
        };
      };
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 503: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['OAuthErrorResponseDto'];
        };
      };
    };
  };
  readonly OAuthController_unlink: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            /** @example null */
            readonly data: Record<string, never> | null;
          };
        };
      };
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['OAuthErrorResponseDto'];
        };
      };
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['OAuthErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly OAuthController_startLink: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['StartGoogleLinkDto'];
      };
    };
    readonly responses: {
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['GoogleOAuthTransactionResponseDto'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['OAuthErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 503: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['OAuthErrorResponseDto'];
        };
      };
    };
  };
  readonly OAuthController_start: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    /** @description Start sign-in or patient/professional signup only. Use the authenticated /api/auth/oauth/google/link/transactions endpoint for linking. Signup legal versions must come from GET /api/auth/registration/bootstrap; sign-in forbids intent and legal versions. */
    readonly requestBody: {
      readonly content: {
        readonly 'application/json':
          | components['schemas']['GoogleSignInTransactionRequest']
          | components['schemas']['GooglePatientSignupTransactionRequest']
          | components['schemas']['GoogleProfessionalSignupTransactionRequest'];
      };
    };
    readonly responses: {
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['GoogleOAuthTransactionResponseDto'];
          };
        };
      };
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json':
            | (components['schemas']['ApiErrorResponseDto'] & unknown)
            | components['schemas']['OAuthErrorResponseDto'];
        };
      };
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['OAuthErrorResponseDto'];
        };
      };
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['OAuthErrorResponseDto'];
        };
      };
      /** @description Google signup supports only patient and healthcare professional intents */
      readonly 422: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['OAuthErrorResponseDto'];
        };
      };
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 503: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['OAuthErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_refreshToken: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['RefreshTokenDto'];
      };
    };
    readonly responses: {
      /** @description token refresh successful */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['RefreshTokenResponseDtoData'];
          };
        };
      };
      /** @description validation error */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description token invalid */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_getRegistrationBootstrap: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['RegistrationBootstrapDto'];
          };
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_resetPassword: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['ResetPasswordDto'];
      };
    };
    readonly responses: {
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            /** @example null */
            readonly data: Record<string, never> | null;
          };
        };
      };
      /** @description Reset code is invalid or expired */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json':
            | (components['schemas']['ApiErrorResponseDto'] & unknown)
            | components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_listSessions: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: readonly components['schemas']['SessionMetadataDto'][];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_revokeSession: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['RevokeOwnedSessionDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            /** @example null */
            readonly data: Record<string, never> | null;
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_revokeAllSessions: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            /** @example null */
            readonly data: Record<string, never> | null;
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_signup: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: {
        /** @description UUID v4 used to safely replay an identical registration */
        readonly 'Idempotency-Key'?: string;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    /** @description Choose exactly one intent. Copy accepted_terms_version and accepted_privacy_version from GET /api/auth/registration/bootstrap immediately before signup. Persona signup forbids organization; organization signup requires it. */
    readonly requestBody: {
      readonly content: {
        readonly 'application/json':
          | components['schemas']['PatientSignupRequest']
          | components['schemas']['ProfessionalSignupRequest']
          | components['schemas']['HospitalSignupRequest']
          | components['schemas']['LaboratorySignupRequest']
          | components['schemas']['PharmacySignupRequest'];
      };
    };
    readonly responses: {
      /** @description account created */
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['RegistrationPendingResponseDtoData'];
          };
        };
      };
      /** @description validation error */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description account already exists */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 503: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_verifySignup: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['VerifySignupDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['VerifySignupResponseDtoData'];
          };
        };
      };
      /** @description Verification code is invalid or expired */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json':
            | (components['schemas']['ApiErrorResponseDto'] & unknown)
            | components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly AuthController_resendVerification: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['ResendAuthChallengeDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['AuthChallengeContinuationDtoData'];
          };
        };
      };
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json':
            | (components['schemas']['ApiErrorResponseDto'] & unknown)
            | components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      readonly 503: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['AuthChallengeErrorResponseDto'];
        };
      };
    };
  };
  readonly BookingController_findAll: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description List of bookings */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: readonly components['schemas']['BookingResponseDto'][];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly BookingController_create: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['CreateBookingDto'];
      };
    };
    readonly responses: {
      /** @description Booking created successfully */
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['BookingResponseDto'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly PatientConsultationController_getStatus: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Booking UUID */
        readonly bookingId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ConsultationStatusResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly PatientConsultationController_connected: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Booking UUID */
        readonly bookingId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ConsultationStatusResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Not connected to the call */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly PatientConsultationController_join: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Booking UUID */
        readonly bookingId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['JoinConsultationResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Not joinable right now */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly BookingController_findOne: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Booking ID */
        readonly id: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Booking details */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['BookingResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly BookingController_cancel: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Booking ID */
        readonly id: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Booking cancelled successfully */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['BookingResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ChatController_getHistory: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Chat history returned. */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ChatHistoryResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ChatController_sendMessage: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['SendMessageDto'];
      };
    };
    readonly responses: {
      /** @description AI response returned. */
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['SendChatMessageResponseDto'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description AI provider request failed */
      readonly 502: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryVerificationDocumentsController_listLaboratoryDocuments: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Laboratory UUID */
        readonly laboratoryId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Returns uploaded documents plus required document types still missing. */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['LaboratoryVerificationDocumentsStatusDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryVerificationDocumentsController_downloadLaboratoryDocument: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly documentType: PathsApiLaboratoriesLaboratoryIdVerificationDocumentsDocumentTypeDownloadGetParametersPathDocumentType;
        /** @description Laboratory UUID */
        readonly laboratoryId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Signed download URL created */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['LaboratoryVerificationDocumentDownloadDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Document not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryVerificationStatusController_getLaboratoryStatus: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly laboratoryId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['LaboratoryVerificationStatusResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Laboratory not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryVerificationStatusController_approve: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly laboratoryId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['LaboratoryVerificationStatusResponseDto'];
          };
        };
      };
      /** @description Invalid status transition */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Admin access required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Laboratory not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryVerificationStatusController_listHistory: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly laboratoryId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: readonly components['schemas']['LaboratoryVerificationStatusHistoryResponseDto'][];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Laboratory not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryVerificationStatusController_reject: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly laboratoryId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['RejectLaboratoryVerificationDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['LaboratoryVerificationStatusResponseDto'];
          };
        };
      };
      /** @description Invalid status transition or missing rejection reason */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Admin access required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Laboratory not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryVerificationStatusController_markUnderReview: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly laboratoryId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['LaboratoryVerificationStatusResponseDto'];
          };
        };
      };
      /** @description Invalid status transition */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Admin access required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Laboratory not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryAuthController_setupAdministrator: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['LaboratoryAdminSetupDto'];
      };
    };
    readonly responses: {
      /** @description laboratory administrator setup completed successfully */
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['LaboratoryAdminSetupResponseDtoData'];
          };
        };
      };
      /** @description validation error */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description unauthorized */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description permission denied */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Laboratory registration/license number already exists, or administrator email belongs to another account */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryVerificationDocumentsController_listMyDocuments: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly 'x-organization-id': string;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Returns uploaded documents plus required document types still missing. */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['LaboratoryVerificationDocumentsStatusDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryVerificationDocumentsController_uploadMyDocument: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly 'x-organization-id': string;
      };
      readonly path: {
        readonly documentType: PathsApiLaboratoriesLaboratoryIdVerificationDocumentsDocumentTypeDownloadGetParametersPathDocumentType;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'multipart/form-data': {
          /**
           * Format: binary
           * @description Maximum size: 10485760 bytes. Accepted MIME types: application/pdf, image/jpeg, image/png, image/webp, image/jpg.
           */
          readonly file: string;
        };
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['LaboratoryVerificationDocumentResponseDto'];
          };
        };
      };
      /** @description Invalid document type or file */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Document changes are not allowed after the application enters review */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description File exceeds size limit */
      readonly 413: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryVerificationDocumentsController_deleteMyDocument: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly 'x-organization-id': string;
      };
      readonly path: {
        readonly documentType: PathsApiLaboratoriesLaboratoryIdVerificationDocumentsDocumentTypeDownloadGetParametersPathDocumentType;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Document deleted */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            /** @example null */
            readonly data: Record<string, never> | null;
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Document changes are not allowed after the application enters review */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryVerificationDocumentsController_downloadMyDocument: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly 'x-organization-id': string;
      };
      readonly path: {
        readonly documentType: PathsApiLaboratoriesLaboratoryIdVerificationDocumentsDocumentTypeDownloadGetParametersPathDocumentType;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Signed download URL created */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['LaboratoryVerificationDocumentDownloadDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Document not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryVerificationStatusController_getMyStatus: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly 'x-organization-id': string;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['LaboratoryVerificationStatusResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Laboratory administrator not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryVerificationStatusController_submitMyVerification: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly 'x-organization-id': string;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['LaboratoryVerificationStatusResponseDto'];
          };
        };
      };
      /** @description Missing required documents or invalid status transition */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Laboratory administrator not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryPostApprovalController_listOperatingHours: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly 'x-organization-id': string;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: readonly components['schemas']['LaboratoryOperatingHourResponseDto'][];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description An active, approved laboratory administrator account is required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryPostApprovalController_setOperatingHours: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly 'x-organization-id': string;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['SetLaboratoryOperatingHoursDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: readonly components['schemas']['LaboratoryOperatingHourResponseDto'][];
          };
        };
      };
      /** @description Invalid or duplicate operating-hour entries */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description An active, approved laboratory administrator account is required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryPostApprovalController_listStaff: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly 'x-organization-id': string;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: readonly components['schemas']['LaboratoryStaffResponseDto'][];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description An active, approved laboratory administrator account is required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryPostApprovalController_inviteStaff: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly 'x-organization-id': string;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['InviteLaboratoryStaffDto'];
      };
    };
    readonly responses: {
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['InviteLaboratoryStaffResponseDtoData'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description An active, approved laboratory administrator account is required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description The email already belongs to a user or active invitation */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryPostApprovalController_acceptStaffInvitation: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['AcceptLaboratoryStaffInvitationDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['AcceptLaboratoryStaffInvitationResponseDtoData'];
          };
        };
      };
      /** @description Invitation is invalid, expired, or no longer usable */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description An account already exists for the invited email */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryPostApprovalController_listTests: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly 'x-organization-id': string;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: readonly components['schemas']['LaboratoryTestResponseDto'][];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description An active, approved laboratory administrator account is required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryPostApprovalController_createTest: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly 'x-organization-id': string;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['CreateLaboratoryTestDto'];
      };
    };
    readonly responses: {
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['LaboratoryTestResponseDto'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description An active, approved laboratory administrator account is required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description A test with this name already exists for the laboratory */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly LaboratoryPostApprovalController_updateTest: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly 'x-organization-id': string;
      };
      readonly path: {
        readonly testId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['UpdateLaboratoryTestDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['LaboratoryTestResponseDto'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description An active, approved laboratory administrator account is required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Laboratory test not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description A test with this name already exists for the laboratory */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly OrganizationController_listForReview: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly organizationId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['OrganizationDocumentChecklistDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Organization not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly OrganizationController_downloadForReview: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly documentType: string;
        readonly organizationId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['OrganizationDocumentDownloadDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Organization document not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly OrganizationController_getStatus: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly organizationId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['OrganizationStatusResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly OrganizationController_approve: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly organizationId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['OrganizationStatusResponseDto'];
          };
        };
      };
      /** @description Invalid status transition */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly OrganizationController_listHistory: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly organizationId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: readonly components['schemas']['OrganizationStatusHistoryResponseDto'][];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly OrganizationController_reject: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly organizationId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['RejectOrganizationDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['OrganizationStatusResponseDto'];
          };
        };
      };
      /** @description Invalid status transition */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly OrganizationController_markUnderReview: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly organizationId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['OrganizationStatusResponseDto'];
          };
        };
      };
      /** @description Invalid status transition */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly OrganizationController_setup: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['SetupOrganizationDto'];
      };
    };
    readonly responses: {
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['SetupOrganizationResponseDtoData'];
          };
        };
      };
      /** @description Invalid organization setup data */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Registration number or administrator email already exists */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly OrganizationController_listMine: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly 'x-organization-id': string;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['OrganizationDocumentChecklistDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Organization not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly OrganizationController_uploadMine: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly 'x-organization-id': string;
      };
      readonly path: {
        readonly documentType: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'multipart/form-data': {
          /**
           * Format: binary
           * @description Maximum size: 10485760 bytes. Accepted MIME types: application/pdf, image/jpeg, image/png, image/webp, image/jpg.
           */
          readonly file: string;
        };
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['OrganizationDocumentResponseDto'];
          };
        };
      };
      /** @description Invalid document, file, or onboarding state */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Organization administrator role required */
      readonly 403: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly OrganizationController_deleteMine: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly 'x-organization-id': string;
      };
      readonly path: {
        readonly documentType: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      /** @description Organization document deleted */
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            /** @example null */
            readonly data: Record<string, never> | null;
          };
        };
      };
      /** @description Documents are locked after review starts */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly OrganizationController_downloadMine: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly 'x-organization-id': string;
      };
      readonly path: {
        readonly documentType: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['OrganizationDocumentDownloadDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Organization document not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly OrganizationController_getMyStatus: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly 'x-organization-id': string;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['OrganizationStatusResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly OrganizationController_submitMine: {
    readonly parameters: {
      readonly query?: never;
      readonly header: {
        readonly 'x-organization-id': string;
      };
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['OrganizationStatusResponseDto'];
          };
        };
      };
      /** @description Required documents are missing or transition is invalid */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly OrganizationController_listApplications: {
    readonly parameters: {
      readonly query?: {
        readonly limit?: number;
        readonly organization_type?: PathsApiOrganizationsOnboardingReviewApplicationsGetParametersQueryOrganization_type;
        readonly page?: number;
        readonly verification_status?: PathsApiOrganizationsOnboardingReviewApplicationsGetParametersQueryVerification_status;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['OrganizationReviewListResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalController_findBySpeciality: {
    readonly parameters: {
      readonly query: {
        /** @description Speciality UUID */
        readonly speciality_id: string;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: readonly components['schemas']['ProfessionalResponseDto'][];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalController_createProfessional: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['CreateProfessionalDto'];
      };
    };
    readonly responses: {
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalResponseDto'];
          };
        };
      };
      /** @description User does not have a valid professional role */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description User or speciality not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Professional profile already exists for user */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalController_findOne: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Professional UUID */
        readonly id: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalDetailResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Professional not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalController_updateProfessional: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Professional UUID */
        readonly id: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['UpdateProfessionalDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalResponseDto'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Professional not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalController_createAvailabilities: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Professional UUID */
        readonly id: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['BulkCreateAvailabilityDto'];
      };
    };
    readonly responses: {
      /** @description Slots created. */
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: readonly components['schemas']['ProfessionalAvailabilityResponseDto'][];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Professional not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description One or more slots already exist */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalController_getReviews: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Professional UUID */
        readonly id: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: readonly components['schemas']['ReviewResponseDto'][];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalController_createReview: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Professional UUID */
        readonly id: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['CreateReviewDto'];
      };
    };
    readonly responses: {
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ReviewResponseDto'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Professional not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Review already submitted for this booking */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalVerificationStatusController_reject: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Professional UUID */
        readonly professionalId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['RejectProfessionalVerificationDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalVerificationStatusResponseDto'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalVerificationDocumentsController_listProfessionalDocuments: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Professional UUID */
        readonly professionalId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalVerificationDocumentsStatusDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalVerificationDocumentsController_downloadProfessionalDocument: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly documentType: PathsApiProfessionalsProfessionalIdVerificationDocumentsDocumentTypeDownloadGetParametersPathDocumentType;
        /** @description Professional UUID */
        readonly professionalId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalVerificationDocumentDownloadDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalVerificationStatusController_listHistory: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Professional UUID */
        readonly professionalId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: readonly components['schemas']['ProfessionalVerificationStatusHistoryResponseDto'][];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalVerificationStatusController_verify: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Professional UUID */
        readonly professionalId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalVerificationStatusResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalController_findMe: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalMeResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalController_createMyAvailabilities: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['BulkCreateAvailabilityDto'];
      };
    };
    readonly responses: {
      /** @description Slots created. */
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: readonly components['schemas']['ProfessionalAvailabilityResponseDto'][];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalController_acceptMyBooking: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Booking UUID */
        readonly bookingId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalAppointmentResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalConsultationController_getStatus: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Booking UUID */
        readonly bookingId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ConsultationStatusResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalConsultationController_connected: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Booking UUID */
        readonly bookingId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ConsultationStatusResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Not connected to the call */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalConsultationController_end: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Booking UUID */
        readonly bookingId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ConsultationStatusResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description No active consultation */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalConsultationController_join: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Booking UUID */
        readonly bookingId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['JoinConsultationResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Not joinable right now */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalController_rejectMyBooking: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Booking UUID */
        readonly bookingId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalAppointmentResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalController_getMyDashboard: {
    readonly parameters: {
      readonly query?: {
        /** @description Dashboard date in YYYY-MM-DD format. Defaults to today. */
        readonly date?: string;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalDashboardResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalController_getMyPatients: {
    readonly parameters: {
      readonly query?: {
        /** @description Filter patients by condition text. */
        readonly condition?: string;
        /** @description Records per page. Defaults to 9 to match the dashboard table. */
        readonly limit?: string;
        /** @description Page number. Defaults to 1. */
        readonly page?: string;
        /** @description Search by patient name, ID, email, phone, or condition. */
        readonly search?: string;
        /** @description Sort patients by a table column. */
        readonly sort_by?: PathsApiProfessionalsMePatientsGetParametersQuerySort_by;
        /** @description Sort direction. */
        readonly sort_order?: PathsApiProfessionalsMePatientsGetParametersQuerySort_order;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalPatientRecordsResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalController_getMyPatientProfile: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Patient user UUID */
        readonly patientId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalPatientDetailResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Patient not found for this professional */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalController_getMyPatientConsultations: {
    readonly parameters: {
      readonly query?: {
        /** @description Records per page. Defaults to 100 for the full history view. */
        readonly limit?: string;
        /** @description Page number. Defaults to 1. */
        readonly page?: string;
      };
      readonly header?: never;
      readonly path: {
        /** @description Patient user UUID */
        readonly patientId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalPatientConsultationsResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalController_getMyPatientNotes: {
    readonly parameters: {
      readonly query?: {
        /** @description Records per page. Defaults to 20 for the full notes view. */
        readonly limit?: string;
        /** @description Page number. Defaults to 1. */
        readonly page?: string;
      };
      readonly header?: never;
      readonly path: {
        /** @description Patient user UUID */
        readonly patientId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalPatientNotesResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalController_createMyPatientNote: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Patient user UUID */
        readonly patientId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['CreateProfessionalPatientNoteDto'];
      };
    };
    readonly responses: {
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalPatientNoteResponseDto'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalController_updateMyPatientNote: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Patient note UUID */
        readonly noteId: string;
        /** @description Patient user UUID */
        readonly patientId: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['UpdateProfessionalPatientNoteDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalPatientNoteResponseDto'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalController_upsertMeProfile: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['UpsertProfessionalProfileDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalMeResponseDto'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalVerificationDocumentsController_listMyDocuments: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalVerificationDocumentsStatusDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalVerificationDocumentsController_uploadMyDocument: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly documentType: PathsApiProfessionalsProfessionalIdVerificationDocumentsDocumentTypeDownloadGetParametersPathDocumentType;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'multipart/form-data': {
          /**
           * Format: binary
           * @description Maximum size: 10485760 bytes. Accepted MIME types: application/pdf, image/jpeg, image/png, image/webp, image/jpg.
           */
          readonly file: string;
        };
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalVerificationDocumentResponseDto'];
          };
        };
      };
      /** @description Invalid document type or file */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description File exceeds size limit */
      readonly 413: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalVerificationDocumentsController_deleteMyDocument: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly documentType: PathsApiProfessionalsProfessionalIdVerificationDocumentsDocumentTypeDownloadGetParametersPathDocumentType;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            /** @example null */
            readonly data: Record<string, never> | null;
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalVerificationDocumentsController_downloadMyDocument: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        readonly documentType: PathsApiProfessionalsProfessionalIdVerificationDocumentsDocumentTypeDownloadGetParametersPathDocumentType;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalVerificationDocumentDownloadDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly ProfessionalVerificationStatusController_getMyStatus: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['ProfessionalVerificationStatusResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly PublicDiscoveryController_getContract: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['PublicDiscoveryContractDto'];
          };
        };
      };
      /** @description Shared limit of 60 public discovery reads per client IP per 60 seconds. Retry-After reports the remaining window in seconds. */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly PublicProfessionalController_list: {
    readonly parameters: {
      readonly query?: {
        /** @description chat or video also returns professionals who offer both; both returns only those who offer both */
        readonly consultation_type?: components['schemas']['ConsultationType'];
        readonly limit?: number;
        /** @description Highest consultation fee to include; not below min_fee when both are sent */
        readonly max_fee?: number;
        /** @description Lowest consultation fee to include */
        readonly min_fee?: number;
        /** @description Defaults to desc. Ties are always broken by identifier, ascending */
        readonly order?: components['schemas']['PublicSortOrder'];
        readonly page?: number;
        /** @description Case-insensitive search term. Surrounding and repeated whitespace is ignored. */
        readonly q?: string;
        /** @description Defaults to rating */
        readonly sort?: components['schemas']['PublicProfessionalSortField'];
        /** @description Canonical identifier from the public speciality catalogue */
        readonly speciality_id?: string;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['PublicProfessionalDirectoryDto'];
          };
        };
      };
      /** @description A query parameter failed validation */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Shared limit of 60 public discovery reads per client IP per 60 seconds. Retry-After reports the remaining window in seconds. */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly PublicProfessionalController_findOne: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Professional identifier from the public directory */
        readonly id: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['PublicProfessionalDetailDto'];
          };
        };
      };
      /** @description Resource not found. Returned identically for missing, malformed, and non-public resources. */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Shared limit of 60 public discovery reads per client IP per 60 seconds. Retry-After reports the remaining window in seconds. */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly PublicProfessionalController_findAvailability: {
    readonly parameters: {
      readonly query: {
        /** @description Opaque next_cursor from the previous response for the same range. Returns the slots that come after it; omit it to start from the beginning. */
        readonly cursor?: string;
        /** @description First calendar date to read, as YYYY-MM-DD. Dates are local to the time zone of each slot, not to the server or the caller. */
        readonly from: string;
        /** @description Last calendar date to read, as YYYY-MM-DD. On or after from; the inclusive range covers at most 31 days and must not have ended in every time zone */
        readonly to: string;
      };
      readonly header?: never;
      readonly path: {
        /** @description Professional identifier from the public directory */
        readonly id: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['PublicProfessionalAvailabilityDto'];
          };
        };
      };
      /** @description A query parameter failed validation */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Resource not found. Returned identically for missing, malformed, and non-public resources. */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Shared limit of 60 public discovery reads per client IP per 60 seconds. Retry-After reports the remaining window in seconds. */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly PublicSpecialityController_list: {
    readonly parameters: {
      readonly query?: {
        readonly limit?: number;
        readonly page?: number;
        /** @description Case-insensitive search term. Surrounding and repeated whitespace is ignored. */
        readonly q?: string;
      };
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['PublicSpecialityCatalogueDto'];
          };
        };
      };
      /** @description A query parameter failed validation */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Shared limit of 60 public discovery reads per client IP per 60 seconds. Retry-After reports the remaining window in seconds. */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly PublicSpecialityController_findOne: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Canonical speciality identifier */
        readonly id: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['PublicSpecialityDto'];
          };
        };
      };
      /** @description Resource not found. Returned identically for missing, malformed, and non-public resources. */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Shared limit of 60 public discovery reads per client IP per 60 seconds. Retry-After reports the remaining window in seconds. */
      readonly 429: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly SpecialityController_findAll: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: readonly components['schemas']['SpecialityResponseDto'][];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly SpecialityController_create: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path?: never;
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['CreateSpecialityDto'];
      };
    };
    readonly responses: {
      readonly 201: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['SpecialityResponseDto'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Speciality name already exists */
      readonly 409: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly SpecialityController_findOne: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Speciality UUID */
        readonly id: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody?: never;
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['SpecialityResponseDto'];
          };
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Speciality not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
  readonly SpecialityController_update: {
    readonly parameters: {
      readonly query?: never;
      readonly header?: never;
      readonly path: {
        /** @description Speciality UUID */
        readonly id: string;
      };
      readonly cookie?: never;
    };
    readonly requestBody: {
      readonly content: {
        readonly 'application/json': components['schemas']['UpdateSpecialityDto'];
      };
    };
    readonly responses: {
      readonly 200: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiSuccessResponseDto'] & {
            readonly data: components['schemas']['SpecialityResponseDto'];
          };
        };
      };
      /** @description Request validation failed */
      readonly 400: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Authentication is required */
      readonly 401: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Speciality not found */
      readonly 404: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
      /** @description Internal server error */
      readonly 500: {
        headers: {
          readonly [name: string]: unknown;
        };
        content: {
          readonly 'application/json': components['schemas']['ApiErrorResponseDto'];
        };
      };
    };
  };
}
export enum PathsApiAuthBrowserLoginMfaVerifyPostParametersHeaderXOHealthClient {
  browser = 'browser',
}
export enum PathsApiLaboratoriesLaboratoryIdVerificationDocumentsDocumentTypeDownloadGetParametersPathDocumentType {
  laboratory_license = 'laboratory_license',
  accreditation_certificate = 'accreditation_certificate',
  cac_registration = 'cac_registration',
  identity_verification = 'identity_verification',
}
export enum PathsApiOrganizationsOnboardingReviewApplicationsGetParametersQueryOrganization_type {
  hospital = 'hospital',
  laboratory = 'laboratory',
  pharmacy = 'pharmacy',
}
export enum PathsApiOrganizationsOnboardingReviewApplicationsGetParametersQueryVerification_status {
  pending = 'pending',
  submitted = 'submitted',
  under_review = 'under_review',
  approved = 'approved',
  rejected = 'rejected',
}
export enum PathsApiProfessionalsProfessionalIdVerificationDocumentsDocumentTypeDownloadGetParametersPathDocumentType {
  professional_license = 'professional_license',
  government_id = 'government_id',
}
export enum PathsApiProfessionalsMePatientsGetParametersQuerySort_by {
  patient = 'patient',
  id = 'id',
  condition = 'condition',
  last_visit = 'last_visit',
}
export enum PathsApiProfessionalsMePatientsGetParametersQuerySort_order {
  asc = 'asc',
  desc = 'desc',
}
export enum AuthAccountResponseDtoStatus {
  pending_verification = 'pending_verification',
  active = 'active',
  suspended = 'suspended',
  deactivated = 'deactivated',
}
export enum AuthChallengeErrorResponseDtoError_code {
  AUTH_CHALLENGE_INVALID = 'AUTH_CHALLENGE_INVALID',
  AUTH_CHALLENGE_CODE_INVALID = 'AUTH_CHALLENGE_CODE_INVALID',
  AUTH_CHALLENGE_EXPIRED = 'AUTH_CHALLENGE_EXPIRED',
  AUTH_CHALLENGE_CONSUMED = 'AUTH_CHALLENGE_CONSUMED',
  AUTH_CHALLENGE_SUPERSEDED = 'AUTH_CHALLENGE_SUPERSEDED',
  AUTH_CHALLENGE_ATTEMPTS_EXHAUSTED = 'AUTH_CHALLENGE_ATTEMPTS_EXHAUSTED',
  AUTH_CHALLENGE_COOLDOWN = 'AUTH_CHALLENGE_COOLDOWN',
  AUTH_CHALLENGE_DELIVERY_UNAVAILABLE = 'AUTH_CHALLENGE_DELIVERY_UNAVAILABLE',
  AUTH_SERVICE_TEMPORARILY_UNAVAILABLE = 'AUTH_SERVICE_TEMPORARILY_UNAVAILABLE',
  AUTH_RATE_LIMITED = 'AUTH_RATE_LIMITED',
}
export enum AuthMembershipResponseDtoRole {
  owner = 'owner',
  admin = 'admin',
  member = 'member',
}
export enum AuthMembershipResponseDtoStatus {
  invited = 'invited',
  active = 'active',
  suspended = 'suspended',
  removed = 'removed',
}
export enum AuthPersonaResponseDtoType {
  patient = 'patient',
  healthcare_professional = 'healthcare_professional',
}
export enum AuthProfessionalResponseDtoVerification_status {
  pending = 'pending',
  verified = 'verified',
  rejected = 'rejected',
}
export enum BookingResponseDtoPayment_status {
  paid = 'paid',
  unpaid = 'unpaid',
}
export enum ChatMessageResponseDtoSender {
  user = 'user',
  ai = 'ai',
}
export enum ConsultationSessionSummaryDtoStatus {
  scheduled = 'scheduled',
  live = 'live',
  ended = 'ended',
  expired = 'expired',
  cancelled = 'cancelled',
  failed = 'failed',
}
export enum ConsultationStatusResponseDtoReason {
  not_video = 'not_video',
  not_confirmed = 'not_confirmed',
  unpaid = 'unpaid',
  too_early = 'too_early',
  window_closed = 'window_closed',
  session_ended = 'session_ended',
  rate_limited = 'rate_limited',
  provider_unavailable = 'provider_unavailable',
  no_active_session = 'no_active_session',
  not_connected = 'not_connected',
  completed_by_professional = 'completed_by_professional',
  patient_no_show = 'patient_no_show',
  window_elapsed = 'window_elapsed',
  cancelled = 'cancelled',
}
export enum ConsultationStatusResponseDtoState {
  unavailable = 'unavailable',
  upcoming = 'upcoming',
  open = 'open',
  in_progress = 'in_progress',
  completed = 'completed',
  closed = 'closed',
}
export enum ConsultationType {
  chat = 'chat',
  video = 'video',
  both = 'both',
}
export enum CreateBookingDtoConsultation_type {
  chat = 'chat',
  video = 'video',
}
export enum EmailChangeStepUpErrorResponseDtoError_code {
  EMAIL_CHANGE_REAUTHENTICATION_REQUIRED = 'EMAIL_CHANGE_REAUTHENTICATION_REQUIRED',
  EMAIL_CHANGE_MFA_REQUIRED = 'EMAIL_CHANGE_MFA_REQUIRED',
}
export enum GooglePatientSignupTransactionRequestConsumer {
  web = 'web',
  mobile = 'mobile',
}
export enum GooglePatientSignupTransactionRequestIntent {
  patient = 'patient',
}
export enum GooglePatientSignupTransactionRequestOperation {
  signup = 'signup',
}
export enum GoogleProfessionalSignupTransactionRequestIntent {
  healthcare_professional = 'healthcare_professional',
}
export enum GoogleSignInTransactionRequestOperation {
  signin = 'signin',
}
export enum HospitalSignupRequestIntent {
  hospital = 'hospital',
}
export enum InviteLaboratoryStaffDtoRole {
  manager = 'manager',
  scientist = 'scientist',
  technician = 'technician',
  phlebotomist = 'phlebotomist',
  receptionist = 'receptionist',
}
export enum JoinConsultationResponseDtoParty {
  patient = 'patient',
  professional = 'professional',
}
export enum LaboratoryOperatingHourResponseDtoDay_of_week {
  monday = 'monday',
  tuesday = 'tuesday',
  wednesday = 'wednesday',
  thursday = 'thursday',
  friday = 'friday',
  saturday = 'saturday',
  sunday = 'sunday',
}
export enum LaboratorySetupResponseDtoOnboarding_status {
  laboratory_created = 'laboratory_created',
  admin_setup_completed = 'admin_setup_completed',
  profile_completed = 'profile_completed',
  verification_submitted = 'verification_submitted',
  verified = 'verified',
}
export enum LaboratorySignupRequestIntent {
  laboratory = 'laboratory',
}
export enum LaboratoryStaffResponseDtoStatus {
  invited = 'invited',
  active = 'active',
}
export enum LegalDocumentType {
  terms_of_service = 'terms_of_service',
  privacy_policy = 'privacy_policy',
}
export enum OAuthContactVerificationResponseDtoError_code {
  OAUTH_CONTACT_VERIFICATION_REQUIRED = 'OAUTH_CONTACT_VERIFICATION_REQUIRED',
}
export enum OAuthErrorCode {
  OAUTH_TRANSACTION_INVALID = 'OAUTH_TRANSACTION_INVALID',
  OAUTH_TRANSACTION_EXPIRED = 'OAUTH_TRANSACTION_EXPIRED',
  OAUTH_TRANSACTION_REPLAYED = 'OAUTH_TRANSACTION_REPLAYED',
  OAUTH_TOKEN_INVALID = 'OAUTH_TOKEN_INVALID',
  OAUTH_SIGNUP_REQUIRED = 'OAUTH_SIGNUP_REQUIRED',
  OAUTH_ACCOUNT_LINK_REQUIRED = 'OAUTH_ACCOUNT_LINK_REQUIRED',
  OAUTH_IDENTITY_CONFLICT = 'OAUTH_IDENTITY_CONFLICT',
  OAUTH_INTENT_NOT_SUPPORTED = 'OAUTH_INTENT_NOT_SUPPORTED',
  OAUTH_LEGAL_VERSION_STALE = 'OAUTH_LEGAL_VERSION_STALE',
  OAUTH_CONTACT_VERIFICATION_REQUIRED = 'OAUTH_CONTACT_VERIFICATION_REQUIRED',
  OAUTH_AUTHENTICATION_FAILED = 'OAUTH_AUTHENTICATION_FAILED',
  OAUTH_LAST_AUTHENTICATOR = 'OAUTH_LAST_AUTHENTICATOR',
  OAUTH_RECENT_AUTH_REQUIRED = 'OAUTH_RECENT_AUTH_REQUIRED',
  OAUTH_TRANSACTION_REQUIRED = 'OAUTH_TRANSACTION_REQUIRED',
  OAUTH_DISABLED = 'OAUTH_DISABLED',
}
export enum OrganizationDocumentChecklistDtoMissing_document_types {
  operating_license = 'operating_license',
  business_registration = 'business_registration',
  accreditation_certificate = 'accreditation_certificate',
  admin_identity = 'admin_identity',
}
export enum PharmacySignupRequestIntent {
  pharmacy = 'pharmacy',
}
export enum ProfessionalAppointmentResponseDtoStatus {
  pending = 'pending',
  confirmed = 'confirmed',
  completed = 'completed',
  cancelled = 'cancelled',
}
export enum ProfilePhotoRemovalDtoCleanup_status {
  pending = 'pending',
  completed = 'completed',
}
export enum ProfilePhotoResponseDtoContent_type {
  image_jpeg = 'image/jpeg',
}
export enum PublicProfessionalSortField {
  rating = 'rating',
  experience = 'experience',
  consultation_fee = 'consultation_fee',
  name = 'name',
}
export enum SignupIntent {
  patient = 'patient',
  healthcare_professional = 'healthcare_professional',
  pharmacy = 'pharmacy',
  laboratory = 'laboratory',
  hospital = 'hospital',
}
export enum UpdatePatientPersonalProfileDtoGender {
  Male = 'Male',
  Female = 'Female',
  Other = 'Other',
}
