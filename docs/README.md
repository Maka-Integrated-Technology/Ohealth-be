# OHealth Server documentation

These documents define the server architecture that code and future agent work
must follow.

## Documents

- [`canonical-auth-profile-consumer-handoff-v1.md`](canonical-auth-profile-consumer-handoff-v1.md)
  — pinned canonical auth and basic profile/settings integration contract for
  consumers.

1. [Architecture](./01-architecture.md) — system boundaries, runtime components,
   and dependency direction.
2. [Identity and access](./02-identity-and-access.md) — registration, verification,
   sessions, MFA, and authorization.
3. [Domain model](./03-domain-model.md) — users, personas, professional profiles,
   organizations, and memberships.
4. [Queues and Redis](./04-queues-and-redis.md) — challenge state, caching,
   transactional outbox, BullMQ, and worker rules.
5. [Rework plan](./05-rework-plan.md) — implementation order and removal of the
   legacy architecture.
6. [Canonical refresh sessions](./canonical-refresh-sessions.md) — rotation,
   replay detection, revocation, migration and retention behaviour.
7. [Password login-code verification](./login-code-verification.md) —
   purpose-bound pre-session proof and client migration contract.
8. [Transactional intent registration](./transactional-intent-registration.md)
   — atomic personas, organizations, legal acceptance, retries, and rollout.
9. [Authentication challenge continuation](./auth-challenge-continuation.md)
   — handle-bound resend, lineage, stable errors, and recovery links.
10. [Public discovery contract](./public-discovery-contract.md) — public route
    boundary, visibility policy, query conventions, and response allowlists.
11. [Private profile photos](./profile-photo-lifecycle.md) — shared account ownership,
    validation limits, object consistency, and deletion semantics.
12. [Legacy auth retirement](./legacy-auth-retirement-139.md) — removed-surface matrix,
    rollback remnants, and consumer migration notes for issue #139.
13. [Video consultations](./06-video-consultations.md) — consultation sessions,
    join authorization, provider tokens, completion, and what is not built yet.

## Documentation status labels

- **Implemented** means code, schema, and tests exist in this repository.
- **Foundation** means the schema or contract exists but runtime behaviour is not
  complete.
- **Target** means an approved design that still needs implementation.
- **Legacy** means code may still compile but must not be extended.

## Current status

| Area                                              | Status      |
| ------------------------------------------------- | ----------- |
| User personas                                     | Implemented |
| Organization memberships                          | Implemented |
| Legal acceptance records                          | Implemented |
| Transactional outbox table                        | Foundation  |
| Role-free registration contracts                  | Implemented |
| Redis authentication challenges                   | Target      |
| Distributed rate limiting                         | Target      |
| BullMQ email worker                               | Target      |
| Rotating refresh-token families                   | Implemented |
| Browser refresh-cookie transport                  | Implemented |
| Encrypted MFA factors                             | Implemented |
| Public discovery contract                         | Foundation  |
| Video consultation sessions and tokens            | Foundation  |
| Video provider webhooks and session sweeper       | Target      |
| Public speciality catalogue                       | Implemented |
| Public professional directory                     | Implemented |
| Public professional details                       | Implemented |
| Public professional availability                  | Implemented |
| Existing role-array authentication                | Retired on `dev`; schema remnant only |
| Canonical account context and capability policies | Implemented |
| Private patient/professional profile photos       | Implemented |
| Verified patient/professional email change        | Implemented |

Update this table whenever an area moves between statuses.

- `google-oauth.md` — canonical Google signup, sign-in, linking, credentials, and retention.
