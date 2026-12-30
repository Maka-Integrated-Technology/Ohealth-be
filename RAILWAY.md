# Railway staging deployment

Build and deploy settings live on each Railway service, not in the repository.
Railway's config-as-code (`railway.toml` / `railway.json`) is deprecated and
stops being read on 2027-01-01. Do not add a `railway.toml` back: Railway
applies a root config file to every service in the project that has no config
file path of its own, and new services can no longer set one. That is how the
worker ended up building the API image. The settings each service needs are
listed under [API service settings](#api-service-settings) and
[Auth challenge delivery worker](#auth-challenge-delivery-worker).

## Create the staging environment

1. Create a Railway project from this GitHub repository.
2. Set the deployment branch to `staging`.
3. Add a Railway PostgreSQL service to the project.
4. Apply the [API service settings](#api-service-settings) to the API service.
5. Add the variables below to the API service.
6. Generate a Railway domain, or attach `api.staging.ohealthltd.com`.

Railway deploys every push to the connected branch. The existing EC2 GitHub
Actions workflow is independent and should be disabled for the `staging`
branch if Railway is replacing the EC2 staging deployment.

## Required variables

Use a Railway reference variable for the database URL:

```env
NODE_ENV=staging
DATABASE_URL=${{Postgres.DATABASE_URL}}
DB_SSL=false

JWT_SECRET=<random 64-character value>
JWT_REFRESH_SECRET=<different random 64-character value>
TOKEN_ACCESS_DURATION=15m
TOKEN_REFRESH_DURATION=7d
HASH_SALT=10

FRONTEND_URL=https://staging.ohealthltd.com
CORS_ORIGINS=https://staging.ohealthltd.com
# Dashboard sign-in. CORS_ORIGINS entries must be HTTPS or the API won't start;
# staging also accepts http://localhost:<port> for dashboard developers.
AUTH_BROWSER_SESSION_ENABLED=true

MAIL_MAILER=resend
RESEND_API_KEY=<resend API key>
MAIL_FROM_ADDRESS=<address on a verified domain>
MAIL_FROM_NAME=OHealth

# Private S3-compatible bucket (Backblaze B2). Required at boot: the storage
# client is built during startup, so a missing or blank value crashes the app
# with "Invalid OBJECT_STORAGE configuration: <NAME>."
OBJECT_STORAGE_ENDPOINT=https://s3.<region>.backblazeb2.com
OBJECT_STORAGE_REGION=<region, for example us-west-004>
OBJECT_STORAGE_ACCESS_KEY_ID=<application key ID>
OBJECT_STORAGE_SECRET_ACCESS_KEY=<application key>
OBJECT_STORAGE_PRIVATE_BUCKET=<private bucket name>
OBJECT_STORAGE_SIGNED_URL_TTL_SECONDS=300
OBJECT_STORAGE_FORCE_PATH_STYLE=false
```

`OBJECT_STORAGE_ENDPOINT` must be an `https://` origin with no path, query, or
credentials.

Do not define `PORT`; Railway injects it. `DB_SSL=false` is appropriate for
Railway's private `DATABASE_URL`. Set it to `true` when using a public or
external PostgreSQL connection that requires TLS.

Generate the JWT secrets locally:

```bash
openssl rand -hex 32
openssl rand -hex 32
```

## Feature variables

Add these when the corresponding staging features are enabled:

```env
GOOGLE_CLIENT_ID=

OBJECT_STORAGE_ENDPOINT=
OBJECT_STORAGE_REGION=
OBJECT_STORAGE_ACCESS_KEY_ID=
OBJECT_STORAGE_SECRET_ACCESS_KEY=
OBJECT_STORAGE_PRIVATE_BUCKET=
OBJECT_STORAGE_SIGNED_URL_TTL_SECONDS=300
OBJECT_STORAGE_FORCE_PATH_STYLE=false

OPENROUTER_API_KEY=
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_MODEL=openai/gpt-5.4-nano
```

Multiple frontend origins can be supplied as a comma-separated
`CORS_ORIGINS` value, for example:

```env
CORS_ORIGINS=https://dashboard.ohealthltd.com,http://localhost:5100
```

## Auth challenge delivery worker

The API validates delivery configuration at startup. Live challenge-producing
auth requests also require a healthy delivery-worker heartbeat and fail closed
while the worker is unavailable; this does not prevent the rest of the API from
starting. `AUTH_CHALLENGE_FLOWS_ENABLED=true` is required. Run the worker as a
second Railway service from the same repository and branch:

1. Create a service from this repository on the `staging` branch.
2. In the service settings, set:
   - Builder: Dockerfile, with Dockerfile path
     `deploy/auth-challenge-worker/Dockerfile`
   - Start command: leave empty so the Dockerfile `CMD` runs, or set
     `npm run auth-challenge-delivery:dispatch -- --continuous --batch-size=10 --interval-seconds=5`
   - Restart policy: Always
   - No healthcheck and no pre-deploy command. The worker has no HTTP server,
     and the API service owns migrations.

   Confirm in the build logs that the image is built from `node:24-alpine` and
   that the step `node scripts/maintenance/check-worker-templates.cjs`
   runs. If the build uses `node:24-slim`, the service is building the API image
   and will crash with `Cannot find module './dispatch-auth-challenge-deliveries.ts'`.

3. Give it these variables, using references to the API service so the secrets
   stay identical: `NODE_ENV`, `DATABASE_URL`, `DB_SSL`,
   `AUTH_CHALLENGE_PEPPER`, `AUTH_CHALLENGE_DELIVERY_KEY`, `MAIL_MAILER`,
   `AUTH_RECOVERY_CONTINUATION_URL`, `RESEND_API_KEY`, `MAIL_FROM_ADDRESS`,
   `MAIL_FROM_NAME`, `FRONTEND_URL` (for example
   `${{ohealth-staging-server.AUTH_CHALLENGE_PEPPER}}`). The worker validates
   `AUTH_RECOVERY_CONTINUATION_URL` at startup just like the API, so configure
   the same URL on both services.

The API also needs `AUTH_CHALLENGE_PEPPER`, `AUTH_CHALLENGE_DELIVERY_KEY`
(base64-encoded 32 bytes, 44 characters ending in `=`),
`AUTH_CHALLENGE_FLOWS_ENABLED=true`, `REGISTRATION_TERMS_VERSION`,
`REGISTRATION_PRIVACY_VERSION`, `REGISTRATION_IDEMPOTENCY_PEPPER` and
`AUTH_RECOVERY_CONTINUATION_URL`.

## API service settings

Set these in the API service's settings:

- Builder: Dockerfile, with Dockerfile path `Dockerfile`
- Pre-deploy command: `npm run migration:run:prod`
- Start command: `npm run start:prod`
- Healthcheck path: `/health`, timeout 300 seconds
- Restart policy: On failure, up to 10 retries

Migrations run once in Railway's pre-deploy phase rather than once per replica.
If a migration fails, Railway does not promote the new deployment.
