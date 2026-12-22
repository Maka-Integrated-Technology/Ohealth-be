/* eslint-disable no-restricted-syntax */
export default () => ({
  env: process.env.NODE_ENV,
  port: parseInt(process.env.PORT, 10) || 4005,

  app: {
    name: process.env.APP_NAME || 'OHealth',
    slug: process.env.APP_SLUG,
    logo_url: process.env.LOGO_URL,
  },

  database: {
    url: process.env.DATABASE_URL,
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT, 10),
    user: process.env.DB_USER,
    pass: process.env.DB_PASS,
    name: process.env.DB_NAME,
    ssl: process.env.DB_SSL === 'true',
  },

  mail: {
    mailer: process.env.MAIL_MAILER,
    host: process.env.MAIL_HOST,
    port: parseInt(process.env.MAIL_PORT, 10),
    username: process.env.MAIL_USERNAME,
    password: process.env.MAIL_PASSWORD,
    encryption: process.env.MAIL_ENCRYPTION,
    resendApiKey: process.env.RESEND_API_KEY,
    from: {
      address: process.env.MAIL_FROM_ADDRESS,
      name: process.env.MAIL_FROM_NAME,
    },
  },

  jwt: {
    secret: process.env.JWT_SECRET,
    accessDuration: process.env.TOKEN_ACCESS_DURATION,
    refreshDuration: process.env.TOKEN_REFRESH_DURATION,
  },

  logger: {
    legLevel: process.env.LOG_LEVEL || 'info',
  },

  google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
  },

  oauth: {
    google: {
      enabled:
        process.env.GOOGLE_OAUTH_ENABLED === 'true' ||
        (process.env.GOOGLE_OAUTH_ENABLED !== 'false' &&
          Boolean(
            process.env.GOOGLE_WEB_CLIENT_IDS ||
            process.env.GOOGLE_MOBILE_CLIENT_IDS ||
            process.env.GOOGLE_CLIENT_ID,
          )),
      webClientIds:
        process.env.GOOGLE_WEB_CLIENT_IDS || process.env.GOOGLE_CLIENT_ID,
      mobileClientIds: process.env.GOOGLE_MOBILE_CLIENT_IDS,
    },
  },

  frontend: {
    url: process.env.FRONTEND_URL,
  },

  cors: {
    origins: (process.env.CORS_ORIGINS || process.env.FRONTEND_URL || '')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  },

  invite: {
    expirationDays: parseInt(process.env.INVITE_EXPIRATION_DAYS, 10) || 7,
  },

  registration: {
    termsVersion: process.env.REGISTRATION_TERMS_VERSION,
    privacyVersion: process.env.REGISTRATION_PRIVACY_VERSION,
    idempotencyPepper: process.env.REGISTRATION_IDEMPOTENCY_PEPPER,
  },

  auth: {
    recoveryContinuationUrl: process.env.AUTH_RECOVERY_CONTINUATION_URL,
  },

  storage: {
    endpoint: process.env.OBJECT_STORAGE_ENDPOINT,
    region: process.env.OBJECT_STORAGE_REGION,
    accessKeyId: process.env.OBJECT_STORAGE_ACCESS_KEY_ID,
    secretAccessKey: process.env.OBJECT_STORAGE_SECRET_ACCESS_KEY,
    privateBucket: process.env.OBJECT_STORAGE_PRIVATE_BUCKET,
    signedUrlTtlSeconds: Number(
      process.env.OBJECT_STORAGE_SIGNED_URL_TTL_SECONDS ?? '300',
    ),
    forcePathStyle: process.env.OBJECT_STORAGE_FORCE_PATH_STYLE ?? 'false',
  },

  consultation: {
    videoEnabled: process.env.CONSULTATION_VIDEO_ENABLED === 'true',
    provider: (process.env.CONSULTATION_VIDEO_PROVIDER ?? 'livekit')
      .trim()
      .toLowerCase(),
    // Off until payments exist: bookings are never marked paid today.
    requirePayment: process.env.CONSULTATION_REQUIRE_PAYMENT === 'true',
    livekit: {
      url: process.env.LIVEKIT_URL,
      apiKey: process.env.LIVEKIT_API_KEY,
      apiSecret: process.env.LIVEKIT_API_SECRET,
    },
  },

  isTest(): boolean {
    return process.env.NODE_ENV === 'test';
  },

  isDev(): boolean {
    const env = process.env.NODE_ENV;
    const envs = ['development', 'localhost', 'local', 'dev'];
    return !env || envs.includes(env);
  },
  isStaging(): boolean {
    return process.env.NODE_ENV === 'staging';
  },
  isProduction(): boolean {
    return process.env.NODE_ENV === 'production';
  },
  hash: {
    salt: process.env.HASH_SALT || '10',
  },
  openrouter: {
    apiKey: process.env.OPENROUTER_API_KEY,
    baseUrl: process.env.OPENROUTER_BASE_URL,
    model: process.env.OPENROUTER_MODEL,
    systemPrompt: process.env.OPENROUTER_SYSTEM_PROMPT,
    contextMessageLimit:
      parseInt(process.env.OPENROUTER_CONTEXT_MESSAGE_LIMIT, 10) || 20,
  },
});
