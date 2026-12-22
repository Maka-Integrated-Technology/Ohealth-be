# Queues and Redis architecture

## Current status

The transactional outbox table is a foundation. Issue #75 currently implements
shared PostgreSQL authentication rate-limit buckets and a dedicated PostgreSQL
challenge-delivery worker with encrypted envelopes, recoverable leases, fencing
and readiness heartbeats. Live producers fail closed when the worker heartbeat
is stale, a lease has expired, or a delivery has been due (not merely pending in
its retry delay) for 120 seconds. Its commands, readiness rule, deployment order
and rollback procedure are documented in `auth-challenge-foundation.md`. Redis and BullMQ remain target
infrastructure; the queue design below describes that target, not the current
authentication worker. PR #113 migrates the live public authentication routes
to the PostgreSQL challenge-delivery worker. Issue #75 remains open for the
required staging deployment, client compatibility, and representative load and
timing evidence before production acceptance.

The canonical Google OAuth implementation also has a dedicated PostgreSQL
outbox consumer for `oauth_google_unlinked` security notifications. It runs as
a separate continuous, health-checked process in the worker Compose stack,
retries delivery with bounded backoff, and records terminal failure in the
outbox. This is an interim PostgreSQL worker; it does not mean the BullMQ target
described below is implemented.

## Redis responsibilities

Use separate logical clients and preferably separate production instances:

| Responsibility      | Example data                                  | Eviction policy          |
| ------------------- | --------------------------------------------- | ------------------------ |
| Security            | challenges, attempts, revocation, rate limits | no unexpected eviction   |
| Authorization/cache | membership permissions, safe reference data   | bounded eviction allowed |
| Queue               | BullMQ jobs and schedules                     | no eviction              |

All connections require TLS where supported, private networking, authentication,
least-privilege ACLs, namespaced keys, monitoring, and memory alerts.

## Key conventions

```text
auth:challenge:{challengeId}
auth:resend:{identityHash}:{purpose}
auth:rate:{dimension}:{valueHash}
auth:session:{sessionId}
auth:revoked:{sessionId}
rbac:{organizationId}:{userId}
idempotency:{scope}:{keyHash}
```

Never put raw email addresses, OTPs, reset tokens, MFA secrets, clinical data, or
other credentials in key names.

## Transactional outbox

When a database change requires an external side effect, the domain transaction
writes an outbox event in the same PostgreSQL transaction. A publisher claims
pending events and enqueues BullMQ jobs.

The outbox event contains identifiers and non-sensitive metadata. For an
authentication email, the queue job should carry a message or challenge
reference, not the raw code. If delivery temporarily requires recoverable secret
material, store it encrypted in a purpose-built short-lived store and delete it
after dispatch.

The Google-unlink event carries only the internal user identifier. Its worker
resolves the verified canonical contact at dispatch time and never persists the
provider token, nonce, or address in the event payload. Aggregate queue depth
and oldest-event age are the worker's operational signals.

Mutable private-document deletion and replacement write a `private_object_delete`
event in the same transaction as the document change. Its payload contains only
the private bucket and opaque object key. The storage cleanup maintenance
command retries pending events with bounded backoff and no terminal failure;
it marks an event published only after every exact-key version and delete
marker is absent. Failed cleanup is therefore visible and retryable even when
the document row has been removed. This command is available for manual use;
production scheduling is deferred to the B2 rollout in #163.
The worker claims a pending record using a recoverable five-minute lease,
performs provider deletion outside the database transaction, and fences
completion by attempt number. Expired claims can be replayed. A successful
ordinary claim scrubs the bucket/key payload after verified absence. Profile-photo
uploads reserve their opaque key in this outbox before provider upload so a
failed activation cannot strand an untracked object. Abandoned upload
reservations keep their opaque key for daily reconciliation, even after a probe
finds no object, because a late PUT may still complete.

## Initial queues

| Queue           | Purpose                                                        |
| --------------- | -------------------------------------------------------------- |
| `email`         | verification, reset, invitation, security alerts               |
| `audit`         | non-blocking enrichment/export of already durable audit events |
| `notifications` | push and in-app notification fan-out                           |
| `documents`     | reports, receipts, exports, and document processing            |

Security audit durability must not depend solely on Redis. The authoritative
event is committed to PostgreSQL before asynchronous enrichment.

## Job rules

- Every job is idempotent.
- Every job has a stable correlation ID.
- Retry transient errors with bounded exponential backoff.
- Validate referenced records again in the worker.
- Set concurrency and provider rate limits explicitly.
- Do not retain completed or failed jobs indefinitely.
- Dead-letter records contain redacted metadata, never the original secret
  payload.
- A final failure produces an operational alert without personal or clinical
  payloads.

## Process model

API and worker processes use the same application modules but separate
entrypoints. The worker does not expose the public API. Shutdown stops accepting
new work and drains in-flight jobs before process exit.

## Failure behaviour

- Redis unavailable during a security check: fail closed with a controlled
  temporary-service response.
- Queue unavailable after an outbox commit: the outbox publisher retries; the
  domain transaction remains durable.
- Email provider unavailable: BullMQ retries and eventually records a redacted
  terminal failure.
- Permission cache unavailable: resolve from PostgreSQL or deny; never grant on
  cache failure.

## Observability

Track queue depth, oldest job age, retry count, terminal failures, challenge
failure rates, resend rates, authentication throttling, and Redis memory. Logs
contain correlation ID, job ID, event type, safe internal identifiers, attempt,
duration, and outcome.
