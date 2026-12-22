# Video consultation plan (replacement of the simulated call)

Status: **Plan / proposal.** Nothing here is implemented. Per `docs/README.md`
labels, every runtime item below is **Target** until code and tests exist.
Nothing in this plan has been committed or applied to any repository.

Scope: patients (mobile app) consult healthcare professionals (management
dashboard, web) by 1:1 video, for scheduled `video` bookings.

### Baseline (what was read)

Findings were re-checked on 12 Dec 2026 against freshly fetched default
branches, not whatever happened to be checked out:

| Repo | Ref read | Notes |
| ---- | -------- | ----- |
| `ohealth-server` | `origin/dev` @ `02c997d` | Every file cited below is identical to the earlier checkout; no call/session/push code exists on `origin/dev`. |
| `ohealth-mobile` | `origin/dev` @ `54df77f` **and** `chore/security-dependency-upgrades` (PR #74, 47 commits ahead, 0 behind) | `origin/dev` is **Expo SDK 54 / RN 0.81.5**. PR #74 is SDK 58 / RN 0.88 plus the Figma screens. The two video screens (`VideoCall`, `VideoConsultationSetup`, `ConsultationCompleted`) and the join gate are the same on both (only a one-line style change differs), so M1-M7 hold on `dev`. Items that exist **only on the PR #74 branch** are tagged _(PR #74)_ below. |
| `ohealth-dashboard` | `origin/HEAD` (`origin/dev`) @ `1c8a65e` | The dashboard's routing changed (single-host router, §5); `docs/architecture.md` there is stale on this point. |

**Dependency on PR #74.** This plan targets Expo SDK 58 / RN 0.88 (New
Architecture always on). Mobile work must start from the branch that contains
PR #74 once it is merged, or from `origin/dev` after it lands; if the video
work has to start earlier, the Phase-0 spike must be repeated on SDK 54 / RN
0.81 and the native build redone after the upgrade. New implementation branches
are cut from a freshly fetched `origin/dev` in every repo.

Provider pricing and SDK claims come from web search and **must be re-verified
with the vendor before contract signature** (marked _verify_).

---

## 1. Why the current implementation "can't cut it"

Short version: **there is no video call.** The screens are a visual mock, and
the backend has no concept of a call. Replacing it is a new feature, not a fix.

### 1.1 Mobile (`ohealth-mobile`)

| # | Finding | Evidence |
| - | ------- | -------- |
| M1 | No media or realtime dependency at all: no WebRTC, no camera/microphone module, no push, no network-state module. Only `expo-keep-awake` is present, transitively. | `package.json` dependencies |
| M2 | The in-call screen is static. The "doctor video" is the profile photo (`<Image>`), the self-view is a grey circle labelled "You", and the file says so in a comment. | `app/screens/appointments/VideoCall.tsx:48-49`, `:65` |
| M3 | Mic, camera and speaker buttons have **no `onPress`**: they do nothing and show no muted state. | `VideoCall.tsx:98-106` |
| M4 | "End call" just navigates to `ConsultationCompleted`. Nothing tells the server the call ended, nothing leaves a room, and the "Consultation completed" screen is reachable by pure client navigation. | `VideoCall.tsx:130-135`, `ConsultationCompleted.tsx` |
| M5 | The pre-call "System check" is a hard-coded list: "Internet: Stable", "Camera: Ready", "Microphone: Ready". Nothing is measured and no permission is ever requested. | `VideoConsultationSetup.tsx:12-28` |
| M6 | No camera/microphone usage strings or Android permissions are declared in the Expo config (`infoPlist` only has the display name and encryption flag). An iOS build that touches the camera without `NSCameraUsageDescription`/`NSMicrophoneUsageDescription` crashes, and App Store review rejects it. | `app.config.ts:50-53` |
| M7 | The "Join" gate is only `status` is `pending` or `confirmed`. It ignores the date/time window, whether the professional accepted (`pending` is allowed), payment, and consultation type is only used to pick chat vs video. A patient can open the "call" days early or before acceptance. | `AppointmentDetails.tsx:80-100`, `features/appointments/utils/formatters.ts:68-70` |
| M8 | _(PR #74 only)_ Chat consultation is also mock (local state seeded from Figma). Same architectural gap; the session model below should not be video-only. | `ChatConsultation.tsx:14-22` |
| M9 | Native modules cannot ship OTA: `expo-updates` runs with `runtimeVersion.policy = "appVersion"`, so adding WebRTC needs a new store build and a version bump. | `app.config.ts` (`updates`, `runtimeVersion`) |
| M10 | _(PR #74 only; `dev` has no payment screens)_ Payment is mock too ("No payment SDK is integrated yet"), so "paid" cannot yet be a join precondition. | `PaymentMethod.tsx` header comment |

### 1.2 Backend (`ohealth-server`)

| # | Finding | Evidence |
| - | ------- | -------- |
| B1 | No call, room, session, token, webhook or provider code exists. `grep` for video/livekit/webrtc/room finds only the `ConsultationType.VIDEO` enum value and unrelated tests. | `src/modules/booking/entities/booking.entity.ts` |
| B2 | `bookings` has date + start time only. There is **no end time or duration**; the slot's `end_time` lives on `professional_availabilities`, and `availability_id` is nullable with `ON DELETE SET NULL`. A join window cannot be computed reliably from the booking alone. | `booking.entity.ts`, `professional-availability.entity.ts:42` |
| B3 | Nothing ever sets a booking to `completed`. `CONFIRMED` is written only by professional accept (`professional.service.ts:516`); `COMPLETED` is only read. So "consultation completed" has no server truth. | grep of `BookingStatus.COMPLETED` |
| B4 | `is_paid` is never set to true anywhere. Payment gating is impossible until a payment flow lands. | grep `is_paid` |
| B5 | Booking reads are patient-scoped (`PATIENT_BOOKINGS`); professionals have only accept/reject and dashboard lists under `/professionals/me/...`. There is no professional "get booking by id" or any join endpoint. | `booking.controller.ts`, `professional.controller.ts:309-331` |
| B6 | The existing audit table `auth_security_events` is a closed, auth-only vocabulary with a fixed 24-month retention policy and immutable triggers. Consultation events do not belong in it and cannot be added without a policy change. | `auth-security-event.enum.ts`, `docs/auth-security-retention.md` |
| B7 | No push infrastructure: no device-token table, no push worker. BullMQ/Redis are documented **targets**, not implemented; the real async mechanism today is the PostgreSQL outbox plus dedicated workers. | `docs/04-queues-and-redis.md`, `src/modules/platform-events` |

### 1.3 Dashboard (`ohealth-dashboard`)

| # | Finding |
| - | ------- |
| D1 | "Join Consultation" appears in `routes/mp-dashboard/_sections/next-appointment.tsx` (opens a dialog) and `dialogs.tsx` (two buttons). The dialog buttons have **no `onClick`**. Nothing joins anything. |
| D2 | `docs/progress.md` still describes appointments as served by MSW mocks (`app/mocks`, `app/features/appointments`, `entry.client.tsx` exist on `origin/HEAD`); the professional dashboard feature (`app/features/professional-dashboard`) calls the real API via `axiosInstance`. Which hooks still hit MSW was not audited. New endpoints need the real backend or MSW handlers in dev. |
| D3 | It is a client-side SPA (React Router 7, `ssr: false`), so a web call client is a plain browser app: `getUserMedia` works, no SSR concerns. **Routing changed:** `app/routes.ts` on `origin/HEAD` is now a single-host router (`/login`, `/onboarding`, and `family("mp-dashboard", "/pro")` etc.) with a post-auth route resolver (`app/features/auth/resolve-post-auth-route.ts`). `docs/architecture.md` still describes the older one-build-per-`VITE_ROUTE` model; the `VITE_ROUTE` build scripts remain in `package.json` but `routes.ts` no longer reads it. |

### 1.4 Consequences for the plan

1. The backend must own the **consultation session** (state, authorization,
   tokens, end/completion). Clients must never decide that a call happened.
2. Native WebRTC means a **new native build** and a Phase-0 compatibility spike
   on Expo SDK 58 / RN 0.88 (New Architecture is always on from RN 0.82).
3. The professional side is **web only** today, so the web client is a first-class
   deliverable, not an afterthought.

---

## 2. Provider and architecture options

### 2.1 Requirements that drive the choice

- 1:1 scheduled consultations; max 2 participants (3rd party later: interpreter/guardian).
- Patients and professionals frequently on **weak mobile networks (Nigeria)**:
  need simulcast/adaptive bitrate, audio-first degradation, TURN over TCP/TLS 443, fast reconnect.
- Health data: Nigerian Data Protection Act 2023 (NDPA) restricts cross-border
  transfer by default and the 2025 GAID adds a cross-border schedule; telemedicine
  platforms are expected to register with the NDPC (_secondary sources; counsel to confirm_).
  Sign a DPA (and a BAA when the vendor offers one) with whichever vendor is chosen.
- Expo SDK 58 / RN 0.88 / New Architecture: need a maintained React Native SDK
  with an Expo config plugin and a **development build** (Expo Go cannot run WebRTC).
- Small team: minimise ops. Keep the door open to self-hosting for residency.

### 2.2 Comparison

Cost model used: a 30-minute 1:1 call = 60 participant-minutes. Prices are list
prices from search results and **need vendor confirmation**.

| Option | RN / Expo SDK 58 | Compliance | Poor-network features | Africa / Nigeria | Cost per 30-min call (indicative) | Ops burden |
| ------ | ---------------- | ---------- | --------------------- | ---------------- | --------------------------------- | ---------- |
| **LiveKit Cloud** (open-source SFU, hosted) | Official `@livekit/react-native` + `@livekit/react-native-expo-plugin` + WebRTC config plugin; **dev build required**; Expo documents the integration. Compatibility with RN 0.88 not confirmed in sources → Phase-0 spike. | BAA reported only on the Scale tier (~$500/mo) or Enterprise (_verify_); SOC 2; region pinning on higher tiers | Simulcast, dynacast, adaptive stream, audio RED/DTX, automatic reconnect (ICE restart + full resume), connection-quality events, embedded TURN incl. TCP/TLS 443 | Only Africa region listed is **South Africa (Johannesburg)**; no Lagos | ≈ $0.03 at $0.0005/min overage; plans: Build free, Ship $50, Scale $500 | Low (managed). Medium if self-hosted |
| **LiveKit self-hosted** (same SDKs) | Identical client code | Data stays in infrastructure we choose; we sign nothing with LiveKit for media | Same features; we own TURN/edge capacity | We choose region (e.g. a Lagos/Johannesburg/EU host) | Servers + egress bandwidth only | **High**: TURN, TLS, multi-node (Redis), upgrades, on-call |
| **Twilio Video** | Twilio's RN SDK is not first-party-maintained like the web SDKs; confirm status and New Architecture support (_verify_). Product EOL (planned Dec 2026) was **reversed** in Oct 2024 | HIPAA-eligible, BAA available | Mature (Group rooms, Network Quality API) | No Africa-specific edge advantage known | ≈ $0.24 at ~$0.004/participant-min (_verify_) | Low |
| **Daily** | `@daily-co/react-native-daily-js` (+ config plugin, needs `react-native-webrtc`); dev build (_verify_ plugin/version vs SDK 58) | BAA at no extra charge but requires paid **Healthcare add-on** (~$500/mo) | Good; prebuilt UI available | Not specific | ≈ $0.09-$0.24 ($0.0015-$0.004/min), 10k free min/mo | Low |
| **Agora** | Official RN SDK (native module, not WebRTC); strong in emerging markets (own SD-RTN), (_verify_ SDK 58 support and HIPAA/BAA terms_) | HIPAA claims exist; contract review needed | Very strong on lossy links | Edge presence in Africa (_verify_) | Per-minute by resolution tier; free monthly allowance | Low, but proprietary; web client is a different SDK |
| **Stream Video** | RN SDK on a WebRTC fork; Expo guide exists (_verify_ SDK 58) | BAA at enterprise level (_verify_) | Good SFU; ships UI kit | Not specific | Per-minute plans, higher floor | Low; couples us to Stream's account/user model |
| **DIY WebRTC** (own SFU/P2P + coturn) | `react-native-webrtc` directly | Fully ours | Everything must be built: simulcast, BWE tuning, reconnect | We choose | Cheapest unit cost | **Highest**; not justified for a small team |

### 2.3 Recommendation: **LiveKit, starting on LiveKit Cloud, designed to be self-hostable**

Why:

1. **Best fit for the stack.** Maintained RN SDK + Expo plugin, same open-source
   server for web (`livekit-client`) and mobile, server SDK for Node (works in NestJS).
2. **Best poor-network toolbox per dollar:** simulcast, dynacast, adaptive
   streams, audio redundancy, quick resume, TURN on 443/TLS.
3. **Residency escape hatch.** It is open source. If the NDPC or counsel
   requires data/media to stay in-country, the same code runs against a
   self-hosted cluster; only `LIVEKIT_URL`/keys change. Jitsi also offers a self-host route (with a weaker React Native story); no other managed candidate does.
4. **Cost is a rounding error** next to the compliance add-on (~$0.03 per call vs $500/mo tier), so choose on fit.

Caveats we accept and must close in Phase 0:

- LiveKit Cloud has **no Lagos region** (nearest: Johannesburg). Measure real RTT/loss from Lagos, Abuja, Port Harcourt on MTN/Airtel/Glo before committing; if poor, move the SFU to a self-hosted node closer to users (e.g. an African cloud/colo).
- Media is encrypted in transit (DTLS-SRTP) but **terminates at the SFU** (not end-to-end). Do not describe the product as E2E encrypted. LiveKit's React Native SDK 3.2.0 ships an E2EE manager/key provider (found in the Phase 0 spike), so E2EE is technically available on web and mobile; it still needs its own test and a key-distribution design before we promise it.
- BAA/DPA, sub-processors, and cross-border mechanism need legal sign-off. Fallback if LiveKit terms are unsuitable: **Twilio Video** (BAA, mature) behind the same provider interface (§3.8).

Implementation rule: the backend talks to the provider only through a small
`VideoProvider` port (create-room/token/remove-participant/verify-webhook) so a
different vendor or self-hosting does not leak into controllers or the schema.

---

## 3. Backend design

Follows `AGENTS.md`: User is organization-neutral; personas are not roles;
authorization resolves **server-side** from the resource relationship; never
trust client-supplied role, organization, IDs, price or verification state;
short-lived tokens; durable audit; retention decisions for new tables.

### 3.1 New module and fit with the domain model

`src/modules/consultation/` (new). Depends on `booking`, `professional`,
`auth` (guards/capabilities), `platform-events` (outbox), not the other way round.

Fit with identity model (`docs/02`, `docs/03`):

- **Patient** = `booking.patient_id` equals the caller's user ID **and** the caller holds `PATIENT_BOOKINGS`.
- **Professional** = `booking.professional.user_id` equals the caller **and** the caller holds `PROFESSIONAL_OPERATIONAL` (approved professional; `docs/02` capability matrix: pending/rejected professionals are denied).
- A user with both personas is resolved per booking relationship, never from a request field. A user who is both sides of the same booking is rejected.
- **Organization:** bookings are professional-scoped today. When bookings gain an `organization_id` (hospital telehealth), the join check must add the active-membership predicate with `X-Organization-Id` and include the organization in every query/cache key (existing rule). Out of scope for v1 but the service signature takes an actor context so it is a local change.
- **Platform admins get no join capability.** No silent observation of a call. Support can read session metadata only.

### 3.2 Data model (new migration; never edit applied migrations)

```text
bookings                      (add) end_time time NULL, duration_minutes smallint NULL
                              -- copied from the slot at booking creation; backfill from
                              -- availability join; default policy for legacy rows (open Q1)

consultation_sessions
  id uuid pk
  booking_id uuid fk bookings  -- one non-terminal session per booking (partial unique)
  channel enum('video')        -- 'chat' later, same lifecycle
  provider text                -- 'livekit'
  provider_room_name text uniq -- opaque random; no names/ids/PHI in it
  status enum('scheduled','live','ended','expired','cancelled','failed')
  join_opens_at timestamptz    -- derived from booking start in Africa/Lagos (docs/03) - 10 min
  join_closes_at timestamptz   -- end + grace
  scheduled_start_at, scheduled_end_at timestamptz
  started_at, ended_at timestamptz null
  end_reason enum('completed_by_professional','left_by_patient','professional_no_show',
                  'patient_no_show','window_elapsed','cancelled','provider_failure') null
  created_at, updated_at

consultation_participants
  id uuid pk                   -- used as the provider identity (opaque; not user_id)
  session_id fk, user_id fk, party enum('patient','professional')  -- server-derived
  unique (session_id, party)
  first_joined_at, last_left_at, join_count

consultation_events           -- append-only, allowlisted columns, no free-form payload
  id, session_id, participant_id null, actor_user_id null,
  event_type enum(...), outcome enum('succeeded','denied','failed'),
  request_source enum('web','mobile','api','provider'), occurred_at,
  provider_event_id text null unique   -- webhook idempotency key

device_push_tokens (Phase 4)
  id, user_id, platform, token, created_at, last_seen_at, revoked_at
```

Rules:

- Room names/identities are random opaque IDs. **No user names, emails, booking IDs, specialities or notes are sent to the provider** (display names are resolved client-side from our API).
- `consultation_events` mirrors the discipline of `auth_security_events`
  (explicit allowlists, insert-only triggers, written in the **same
  transaction** as the state change via the same `recordInTransaction` pattern),
  but is a **separate table** because B6 forbids reusing the auth table. (Open Q5: alternative is widening the auth audit vocabulary and retention policy, rejected here as a policy change.)
- Booking → session is created lazily at first authorized join, or by an outbox-driven job at confirmation if we want reminders to reference it. Lazy keeps no-show rooms from existing.

### 3.3 Booking lifecycle integration

```text
booking: pending --accept--> confirmed --(session ended by professional)--> completed
                         \-- cancel ----> cancelled   (also cancels scheduled session, removes participants)
session: scheduled -> live (both parties' connections confirmed with the provider) -> ended
         scheduled -> expired (window elapsed with no/one party) -> end_reason = *_no_show
```

- **Only the server completes a booking**, inside one transaction with the session end and an event row. Patient leaving never completes it (prevents a patient forfeiting/forcing completion).
- **Single completion rule in v1:** the professional's explicit "End consultation" is the only path to `completed` (completed if the patient was issued a token, otherwise `expired` as `patient_no_show` and the booking stays `confirmed` for a human/refund decision, open Q4). The session sweeper only **expires** sessions past `join_closes_at`; it never completes a booking. There is no "both present for N minutes" timer, and webhook presence never completes anything (open Q3 answered for v1; revisit after the pilot).
- `ConsultationCompleted` on mobile becomes a render of server state, not a navigation target.

### 3.4 Join authorization and token issuance

Two thin controllers (patient and professional), one application service. Routes
are shown relative to the API prefix (see `docs/01` API principles):

```text
POST /bookings/:bookingId/consultation/join                       (@RequireCapabilities PATIENT_BOOKINGS)
POST /professionals/me/bookings/:bookingId/consultation/join      (@RequireCapabilities PROFESSIONAL_OPERATIONAL)
GET  /bookings/:bookingId/consultation                            (status, opens_at; patient)
GET  /professionals/me/bookings/:bookingId/consultation           (status; professional)
POST /professionals/me/bookings/:bookingId/consultation/end       (professional only; idempotent)
POST /bookings/:bookingId/consultation/leave                      (best-effort presence hint; server trusts webhooks)
POST /webhooks/livekit                                            (signature-verified, §3.5)
```

`ConsultationAccessService.authorizeJoin(actor, bookingId)`:

1. JWT guard + capability guard (existing). Re-reads account/session state (existing behaviour: JWTs carry no roles).
2. Load booking with predicate on the actor's relationship in the **query** (`WHERE id = :id AND patient_id = :userId` / `AND professional.user_id = :userId`). Not found **and** not yours return the same `404` (no existence leak, same style as `BookingService.findOne`).
3. `consultation_type = 'video'`, `status = 'confirmed'` (never `pending`).
4. Payment: `is_paid` must be true **once payments exist** (B4); behind a config flag until then, default off for the pilot, documented as a known gap.
5. Time window from **server clock**: `join_opens_at ≤ now ≤ join_closes_at`, using the slot's stored zone (Africa/Lagos). Too early/late returns `409` with `opens_at`/`closes_at` to the authorised owner only.
6. Session not terminal. Cancelled/ended bookings fail closed.
7. Per-user and per-booking rate limit using the existing PostgreSQL buckets; fail closed on limiter failure (matches Redis-unavailable rule).
8. In **one transaction**: upsert session + participant (`party` derived, never accepted), write `token_issued` (or `token_denied`) event.
9. Mint the provider token (outside the DB transaction), return it.

Token contents (LiveKit access token):

- TTL **120 seconds** (only needs to cover connect; once connected the LiveKit
  server pushes refreshed tokens to the client, and the client re-requests a token for rejoins after a long drop).
- Grants: `roomJoin`, exact `room` = opaque room name, `canPublish` restricted by `canPublishSources` to camera and microphone, `canSubscribe`; **no** `roomAdmin`, `roomRecord`, `ingressAdmin`, `hidden`. `canPublishData=false` in v1 (no in-call chat; keeps PHI out of the data channel).
- `identity` = `consultation_participants.id`; no name, no metadata containing PHI.
- Room config: `maxParticipants = 2`, `emptyTimeout` 120 s, `departureTimeout` 120 s, sent at creation **and** in the token's `roomConfig`, so a stray token cannot invite a third party even into an auto-created room.
- **Room creation on first join only:** the backend calls `ensureRoom` only when no token has been issued in the session yet (derived from `consultation_participants.join_count`, no extra column). A failure there is a `503`. Rejoins never call the room API, so a room API outage cannot block a reconnect.

Response: `{ url, token, expires_at, session: { id, status, opens_at, closes_at }, party }`. Never the API key/secret.

Further controls:

- A second join for the same party replaces the first connection (same identity), so a stolen token cannot silently co-exist with the legitimate client; the old one is disconnected and the event is recorded.
- On `cancelled`/`ended`/window close the service calls `removeParticipant`/`deleteRoom` to disconnect current participants. **Correction (Opus review, to verify against LiveKit docs):** this does *not* invalidate an unexpired token, and a join can auto-create a deleted room with default settings (losing `maxParticipants = 2`). **Implemented:** the token carries `roomConfig` (`maxParticipants`, `emptyTimeout`, `departureTimeout`) and `canPublishSources` (camera, microphone); TTL cut to **120 s** (LiveKit pushes refreshed tokens to connected clients; a rejoin after expiry calls `join` again); End deletes the room; a patient counts as attended only after a provider-verified `connected` report, so a token alone is a no-show; unit tests decode the token and assert all of this. **Still to verify with a live test:** that LiveKit applies the token `roomConfig` when it auto-creates a room, and whether LiveKit Cloud lets auto-create be disabled (self-hosted: `room.auto_create: false`). If auto-create is disabled, rejoins after the room was reaped need the room re-created first, so decide that together. **Residual (narrowed):** the webhook now deletes any room that starts, or any participant that joins, for a terminal session, so the window after End is the webhook delivery latency; it is back to up to 120 s only if the webhook is unregistered or failing.
- Provider API key/secret live only in server env/secret manager (like `MFA_ENCRYPTION_KEY`); never logged.

### 3.5 Webhooks (provider → backend)

- **Implemented** (`POST /webhooks/livekit`, see `docs/06-video-consultations.md` for behaviour and registration). Its only action in v1 is closing a room that reappears for a terminal session (removes the participant, deletes the room, records `room_closed_after_end`); other events are recorded only. Needs a live test against a real LiveKit project.
- Endpoint is public but **authenticated by signature**: LiveKit signs with a JWT whose claim contains the body SHA-256. Use the provider SDK's receiver on the **raw body** (Nest raw-body must be enabled for this route only). Reject stale or unsigned events.
- Events consumed: `room_started`, `participant_joined`, `participant_left`, `room_finished` (and `egress_*` if recording is ever enabled). Rejected signatures get a bare `401` and **no** audit row (no unbounded writes by unauthenticated callers); `webhook_rejected` is a log line only.
- Idempotent: insert `consultation_events` with unique `provider_event_id`; duplicate = `200` no-op. Respond fast; state transitions are small transactions, anything slow goes through the outbox.
- Webhooks are recorded as presence hints only; they are not trusted to grant, mark attendance, set `live` (that is the provider-verified `connected` call) or complete anything, and `room_finished` does not complete a booking (§3.3). Unknown room names are dropped and counted.
- Provider is the source of truth for **presence**; PostgreSQL is the source of truth for **authorization and lifecycle**.

### 3.6 Background work

Use the existing pattern (PostgreSQL outbox + dedicated worker/maintenance command), not BullMQ (still a target, `docs/04`):

- **Session sweeper** (every minute): expire sessions past `join_closes_at`, close rooms, apply no-show end reasons. It never completes a booking (§3.3). Idempotent, bounded batches.
- **Reminders:** outbox events `consultation_reminder_due` T-15 min. v1 sends **email** through the existing email module; push is added in Phase 4.
- Outbox payloads carry only session/booking/user identifiers. **Push text is PHI-free** ("Your appointment is starting soon"; no professional name, speciality or reason).

### 3.7 Audit events and retention

| Data | Where | Contains | Retention decision (proposed; **needs DPO/legal approval before production**) |
| ---- | ----- | -------- | ------------------------------------------------------------------ |
| `consultation_sessions` / `consultation_participants` | PostgreSQL | timestamps, opaque IDs, status, end reason | Follows booking record retention (clinical-adjacent). Propose 24 months online then de-identify; align with the booking/medical-record schedule once defined (open Q6). |
| `consultation_events` | PostgreSQL, insert-only | event type, outcome, actor/participant IDs, source | 24 months, mirroring `auth-security-retention.md` (archive/purge procedure reused). |
| Media (audio/video) | **Not stored.** Recording disabled by default | n/a | n/a |
| Recordings (**only if later approved**) | Private bucket via existing storage boundary, opaque keys, signed URLs after authorisation, Object Lock/versioning per `docs/01` | PHI | Needs: explicit **both-party consent** recorded before the call, retention period, deletion path with exact-version deletion, and egress to our own bucket (provider must not retain). Default: **do not record in v1**. |
| `device_push_tokens` | PostgreSQL | token, platform | Deleted on logout/revoke and after 90 days without use. |
| Provider-side data | LiveKit | room name, identity, IPs, quality metrics | Disable provider-side recording/analytics retention where configurable; document the sub-processor, DPA and transfer mechanism. |
| Logs | Winston | request ID, session ID, event, status | No tokens, room names, names, or media metadata beyond IDs. |

Security audit events to emit (all via same-transaction insert): `token_issued`, `token_denied` (with reason code, **without** revealing the booking exists to the caller), `participant_joined`, `participant_left`, `session_started`, `session_ended`, `session_expired`, `participant_removed`, `webhook_rejected`.

### 3.8 Provider port

```ts
interface VideoProvider {
  createRoom(name: string, opts: { maxParticipants: 2; emptyTimeoutSec: number }): Promise<void>; // first join of a session only
  issueToken(room: string, identity: string, ttlSec: number): Promise<string>;
  removeParticipant(room: string, identity: string): Promise<void>;
  deleteRoom(room: string): Promise<void>;
  verifyWebhook(rawBody: Buffer, authHeader: string): NormalizedProviderEvent; // throws on bad signature
}
```

`LiveKitProvider` implements it; a `FakeVideoProvider` is used in unit/integration tests and e2e.

### 3.9 Documentation changes required (per `AGENTS.md`)

- New `docs/06-video-consultations.md` (this plan's backend section, finalized after Phase 0), linked from `docs/README.md`; add rows "Consultation sessions" and "Video provider integration" to the status table as **Target**, then update as phases land.
- Mention consultation events in `docs/04` outbox section (new event types) and the retention table.
- PR template statement for each backend PR: affects authorization, protected health data (call metadata), retention, background jobs, push delivery.

---

## 4. Mobile design (`ohealth-mobile`)

### 4.1 Dependencies and build

- Add (versions pinned by the Phase-0 spike): `@livekit/react-native`, its WebRTC peer (`react-native-webrtc`/LiveKit fork), `@livekit/react-native-expo-plugin`, `@config-plugins/react-native-webrtc`, `expo-keep-awake` (explicit), `expo-notifications` (Phase 4), a connectivity module (`@react-native-community/netinfo` or `expo-network`).
- `app.config.ts`: add plugins with camera/microphone usage strings; iOS `UIBackgroundModes: ["audio"]`; Android `CAMERA`, `RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS`, `BLUETOOTH_CONNECT` (headset audio on Android 12+), `POST_NOTIFICATIONS`. Call `registerGlobals()` once at the entry point.
- **Android background calls are Phase 2 (MVP), not hardening:** on Android 14+ a call that keeps running when the app is backgrounded needs a foreground service declared with the `microphone` and `camera` types (`FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MICROPHONE`, `FOREGROUND_SERVICE_CAMERA`) and the matching Play Console foreground-service declarations (_verify_ current Play policy wording). Without it a patient who switches app loses the call.
- **Native rebuild + app version bump** (M9): ship through EAS dev/preview/production builds, not OTA. Existing `ios-simulator` EAS profile and `expo-dev-client` cover dev builds.
- Hard rule from the repo's `AGENTS.md`-style discipline elsewhere: no secrets in the app; the app only receives `{url, token}`.

### 4.2 Screens and state machine

Keep the existing route names (`VideoConsultationSetup` → `VideoCall` → `ConsultationCompleted`) so deep links and `config/route.ts` helpers stay valid. One hook owns the call:

```text
useConsultationCall(bookingId)
  states: loading → blocked(reason: too_early|cancelled|not_confirmed|unpaid|no_permission)
        → permissions → deviceCheck → lobby (connected, waiting for professional)
        → live ⇄ reconnecting ⇄ degraded(audio-only)
        → ended(reason: self|remote|window|error)
```

- Server state drives the UI: `GET …/consultation` decides what the "Join" button on `AppointmentDetails` shows (replaces `isUpcomingBooking`). A countdown shows "Opens in 08:12" when too early.
- **Permissions flow** (screen before device check): explain why (one sentence each) → system prompt for mic then camera → on `denied` show a retry; on `blocked` show "Open Settings" (`Linking.openSettings()`); allow **audio-only join** if only the camera is refused. Re-check on `AppState` change back to active.
- **Device check (real, v1 = camera preview + mic meter):** camera preview via the WebRTC stack (same code path as the call) and a live mic level meter. No separate network-test room connection and no Bluetooth route picker in v1 (the OS routes to a connected headset). This replaces the hard-coded CHECKS list (M5).
- **Lobby:** patient joins the room muted and sees "Waiting for Dr. … to join" (presence from the provider). Network quality is shown here from the SDK's connection-quality events (Good/Fair/Poor with advice); this replaces a dedicated network test. The professional's join flips to `live`.
- **In-call UI (match the current layout, to be re-verified against Figma, open Q8):** full-bleed remote video (initials/avatar placeholder when remote camera is off or degraded), draggable self-view, top pill (avatar, name, "Video consultation", elapsed time, connection-quality dot), controls: mic, camera, speaker/route, flip camera, end (opens the existing "End consultation?" confirm). Muted/off states must show a slashed icon and `accessibilityState`. Keep screen awake; hide the status bar chrome; disable swipe-back while live (hardware back opens the confirm).
- **Background/interruptions (Phase 2):** keep audio running when the app is backgrounded (iOS background audio mode, Android 14+ foreground service with microphone/camera types, §4.1); pause video upload when backgrounded; handle incoming cellular/phone calls (audio-session interruption → auto-mute, then prompt to resume); follow OS headset route changes (no in-app picker in v1).
- **End of call:** patient "End" = leave room + `POST …/leave` (best effort), then show a server-driven result: `completed` → `ConsultationCompleted`, or `The professional hasn't ended the session; you can rejoin until HH:MM` if the window is still open. Never navigate to "completed" locally (M4).
- **Post-call review flow:** `ConsultationCompleted` → "View summary" (existing `AppointmentSummary`) and the existing `ReviewModal`/`createProfessionalReview` (requires `booking_id`, already supported by `CreateReviewPayload`). Prompt for a review on first view of a `completed` booking; allow "later". Add a quick "How was the call quality?" (1-5 + reason chips) posted to a small endpoint that stores only enumerated codes (no free text) to guide network tuning.

### 4.3 Poor networks (Nigeria profile)

- Default capture/publish **360p ≤ 24 fps**, simulcast layers (≈180p/360p), `adaptiveStream` + `dynacast`, Opus **DTX + RED**, 720p only on explicit opt-in over Wi-Fi.
- **Audio-first degradation:** if connection quality is `poor` for ~8 s or measured loss >10%, auto-pause outgoing video (banner: "Poor connection: video paused to keep the call clear") with a manual "Try video" button. A user-visible **Data-saver** toggle (audio-only) in the device check.
- **Reconnection:** SDK handles ICE restart/resume; the UI shows `Reconnecting…` immediately and a hard timeout (60 s) after which it asks the backend for a fresh token (`/join` is idempotent for the same party) and reconnects. Listen to NetInfo for Wi-Fi ↔ cellular switches and trigger a proactive reconnect. The server keeps the session `live` through a participant disconnect and only ends it by window/professional action, so a drop does not end the consultation.
- TURN over TCP/TLS 443 enabled; test on carrier networks that block UDP.
- Show connection quality in the lobby and call (from connection-quality events) and an explicit "Your connection can't support video" message instead of a silent black screen.
- Telemetry (privacy-safe): per-call aggregate quality counters (reconnect count, time in poor, audio-only fallback), no media or content.

### 4.4 Push notification for starting calls (Phase 4)

v1 reminders go by **email** (§3.6); push below lands in Phase 4.

- `expo-notifications`; ask permission **after** the first video booking is confirmed, not at app launch. Register token via `POST /devices` (Phase 4); delete on logout.
- Notification types: booking confirmed, T-15 reminder, "Your professional is waiting" (when the professional joins first). Android channel `consultations` with high importance; iOS `timeSensitive` interruption level (entitlement _verify_).
- Payload: only `{ type, booking_id }` and generic text. Tapping deep-links (`ohealth://appointments/<id>/video`) through the auth gate to `VideoConsultationSetup`; **never** carries a join token (token is minted when the user presses Join).
- Scheduled consultations only in v1: **no CallKit/ConnectionService "ringing"**. It requires VoIP push infrastructure and Apple/Google policy compliance; revisit in Phase 6 if product wants ad-hoc "call now".

### 4.5 Tablet layout

_(PR #74 only: `ResponsiveFrame` and `constants/layout.ts` do not exist on `origin/dev`; on `dev` the app is portrait-locked with `supportsTablet: true` and no width cap.)_ On the PR #74 branch the app renders inside `ResponsiveFrame` (max 600 pt centred column, `constants/layout.ts`) and is portrait-locked.

- **v1:** stay inside the column. Remote video fills the column (`objectFit: cover`), self-view and controls anchor to the column, side areas keep `FRAME_BACKGROUND`. Use `useWindowDimensions` (not `Dimensions`) so iPad Split View/Slide Over resizes work. Sheets/modals use `sheetColumn` like other screens (the end-call modal currently covers the column only; keep that).
- **Phase 6 option:** let the in-call route render outside the frame full-bleed, and allow landscape for this route only (`expo-screen-orientation`), two-pane on width ≥ 768. This needs the iPad orientation config and camera rotation handling, so it is explicitly deferred.
- Verify camera orientation/mirroring on iPad (portrait-locked app with a rotated device) in QA.

---

## 5. Professional side (dashboard)

The professional uses the web dashboard (medical-professional surface, served under `/pro` by the single-host router; SPA). No professional mobile app exists, so the web client must be solid on hospital/clinic Wi-Fi and phone hotspots.

- **Dependencies:** `livekit-client` (+ `@livekit/components-react` if we want its hooks; custom UI with shadcn primitives is fine). Follow `docs/folder-structure.md`: `app/features/consultation/{api,hooks,types}.ts`, query keys in `lib/utils/query-keys.ts`, route `app/routes/mp-dashboard/consultations/[bookingId]/page.tsx` (served at `/pro/consultations/:bookingId`; the `[id]` folder convention is already used by `mp-dashboard/patients/[id]`), guarded by the existing session/post-auth resolver so only an approved professional reaches it (the server remains the authority). Update `docs/architecture.md` (also stale on routing, D3), `docs/folder-structure.md`, `docs/progress.md` per the repo's "update docs, don't duplicate rules" instruction.
- **Entry points:** wire the three dead "Join Consultation" buttons (D1) to navigate to the consultation route. Button state comes from a **server-computed field** on the dashboard appointment DTOs (`consultation: { can_join, opens_at, closes_at, status }`), not client date math (the server clock is authoritative).
- **Screens:** (1) device check: browser permission prompt, camera preview, mic meter, speaker/camera/mic selection (`enumerateDevices`), network quality; plain guidance for blocked permissions and unsupported browsers; (2) waiting room: shows patient waiting/not yet arrived; (3) in-call: remote video, self-view, mute/camera/device switch/screen-share off, **End consultation** (calls the server `end`, which completes the booking) vs **Leave** (rejoin allowed); (4) side panel with patient context and **notes** using the existing `me/patients/:patientId` and notes endpoints (`PROFESSIONAL_PATIENT_CARE`), loaded only after relationship-checked API responses.
- **Safety:** one active tab per professional: a second tab/device replaces the first and the first shows "You joined from another window". HTTPS only (`getUserMedia`). Do not log tokens or room names in the console or Sentry breadcrumbs.
- **Connectivity:** TURN/TCP 443 so hospital firewalls work; show reconnect banner; same audio-first degradation rules as mobile (shared constants documented in `docs/06`).
- **Dev:** add MSW handlers for the new endpoints (D2) and an optional dev-only "fake camera" toggle.
- **Later:** hospital organisations managing many professionals need org-scoped session listings (`X-Organization-Id` + membership), and an interpreter/third-party join.

---

## 6. Delivery plan

Effort assumes one backend, one mobile, one web engineer, plus part-time QA/devops. Numbers are engineer-weeks and are **rough (±40%)**.

| Phase | Outcome | Effort | Exit criteria |
| ----- | ------- | ------ | ------------- |
| **0. Decisions + spike** | Provider chosen, risks measured | BE 0.5, mobile 1, devops 0.5, legal (calendar time, parallel) | Confirm PR #74 (SDK 58) merge timing; a dev build on Expo SDK 58/RN 0.88 from the PR #74 line (iOS + Android real devices) joins a LiveKit room with a web participant; RTT/loss/bitrate measured from Lagos/Abuja on MTN/Airtel/Glo vs Johannesburg (and a self-hosted candidate); DPA/BAA + NDPC cross-border position written; Figma in-call frames checked. **Go/no-go gate** (fallback: Twilio/Daily behind the port). |
| **1. Backend core** | Sessions, authorization, tokens, end/complete, webhook | BE 2.5 | Migration applied on staging; join authz matrix tests green; webhook signature + idempotency tests; `docs/06` merged; booking end-time/duration backfilled. |
| **2. Mobile MVP** | Real call, permissions, device check (camera preview + mic meter), lobby with connection quality, in-call, end flow, **Android background calls** | Mobile ≈4 | Patient↔web call on real devices; permissions denied/blocked paths; server-driven end/complete; call survives backgrounding on Android 14+ (foreground service with microphone/camera types, `BLUETOOTH_CONNECT`) and iOS; Play Console foreground-service declarations submitted; no mock text left in `VideoCall.tsx`/`VideoConsultationSetup.tsx`. |
| **3. Dashboard** | Professional can run a consultation | Web 2.5 (parallel with 2) | Join/waiting/in-call/end working; notes side panel; multi-tab handling; MSW handlers. |
| **4. Notifications + reminders** | Push for booking confirmed/T-15/waiting (email reminders already in v1) | BE 1, mobile 1 | Token registration, outbox worker, PHI-free payloads, deep link through auth gate, Android 13+ permission flow. |
| **5. Poor-network hardening + pilot** | Production readiness | Mobile 1.5, BE 0.5, QA 1.5, devops 1 | Throttled-network matrix passes (§7); load test of N concurrent rooms; dashboards/alerts; runbook; staged rollout behind a flag to a small professional cohort. |
| **6. Optional** | Tablet full-bleed, PiP, CallKit "ring", recording with consent, E2EE, in-call chat, 3rd participant | — | Each needs its own mini-plan and legal review. |

Total ≈ **18-21 engineer-weeks**. Phases 1-3 (≈8-10 calendar weeks with 2 and 3 in parallel and phase 0 front-loaded) are the minimum for an internal demo; **phase 5 is required before real patients**. Realistic calendar time to a **real-patient pilot is ≈12-14 weeks**, gated by legal (DPA/BAA, NDPC cross-border position) rather than engineering.

Rollout: `consultation.video.enabled` flag server-side and per-professional allowlist; keep the current "mock" path **removed**, not hidden: a fake call UI in production is itself a patient-safety and trust problem.

### Risks

| Risk | Impact | Mitigation |
| ---- | ------ | ---------- |
| WebRTC module not working on RN 0.88/New Arch | Blocks mobile | Phase-0 spike on real devices; pin versions; fallback provider through the port |
| No Lagos region; high RTT/loss | Bad quality | Measure early; audio-first fallback; self-hosted node closer to users |
| Cross-border/NDPA position unresolved | Launch blocker | Counsel + NDPC registration in Phase 0; consent text; residency option |
| Payment not implemented | Cannot enforce paid join | Feature-flag the paid check; track as dependency; do not charge via call |
| Native build/store review friction (permissions, background audio) | Delays | Declare usage strings early; plan an EAS build + TestFlight cycle in Phase 2 |
| Low-end Android devices (thermal, codec) | Crashes/overheat | Device lab with 2-3 low-end Nigerian-market phones; cap 360p; H.264/VP8 fallback |
| Professionals' browsers/networks | Support load | Browser/permission checks, hotspot guidance, TURN 443 |
| Webhook loss or duplication | State drift | Idempotent events, sweeper reconciliation, provider room-list reconciliation |
| Premature "completed" or missed completion | Billing/clinical record errors | Server-only completion with explicit policy; metrics on `expired` sessions |
| Scope creep (chat, recording, ringing) | Delay | Phase 6 backlog with separate sign-off |

## 7. Testing strategy

### 7.1 Backend

- **Unit:** `ConsultationAccessService` decision table: patient/professional/both-personas/stranger/other-professional; booking `pending|confirmed|cancelled|completed`; chat booking; too early/late (boundary ±1 s, time zone, DST irrelevant for Lagos but test zone derivation); unpaid with flag on/off; terminal session; rate-limit failure fails closed.
- **Security boundary tests (required by `AGENTS.md`):** body-supplied `role`, `party`, `identity`, `room`, `organization_id` are rejected by the validation pipe; another user's booking returns the same 404 as a missing one; token never contains roomAdmin/record grants; TTL ≤ 5 min; cancelled booking removes participants and invalidates reuse; webhook with bad/missing/replayed signature rejected; unknown room dropped; duplicate event ID is a no-op; audit rows exist for every grant/denial; no token, room name or name in logs.
- **Integration (Postgres via the existing `src/database/tests` pattern):** partial-unique one-live-session-per-booking, insert-only triggers on `consultation_events`, transactional completion, sweeper idempotency, migration backfill.
- **Provider contract:** run a local `livekit-server --dev` container in CI for a real token → join → webhook round trip; `FakeVideoProvider` for everything else.

### 7.2 Mobile

- **Unit:** state-machine reducer (all transitions including reconnect timeout → new token), permission mapping, join gating from server state, countdown.
- **Simulators cannot use a real camera.** Strategy:
  - **iOS Simulator:** no camera and limited audio; use it for UI states, permissions-prompt copy, navigation and the state machine with an injected **fake media layer** (`MediaSource` interface: real WebRTC vs a synthetic canvas/colour-bars track published from the app in dev only). Real media only on devices.
  - **Android Emulator:** supports a virtual camera scene or host webcam passthrough, so it can do a full publish/subscribe loop locally.
  - **Remote-party bot:** `lk` CLI / a small Node script joins the same room and publishes a looping test video + audio, so the simulator can **receive** real video and the team can exercise remote video, remote muted, remote left, and reconnect without a second human.
  - **Real devices (TestFlight / EAS internal):** required before each release: 1 recent iPhone, 1 older iPhone, 1 iPad, and at least 3 Android phones including 2 low-end models common in Nigeria.
- **Network conditions:** iOS Network Link Conditioner ("Very Bad Network", 3G/Edge profiles), Android emulator `network speed/delay`, or a Wi-Fi AP + `tc netem`/Toxiproxy for the TURN path. Target profile: ~1 Mbps down, 300-500 ms RTT, 3-5% loss, plus blackout of 5/15/45 s and Wi-Fi↔cellular handover. Assert: audio stays intelligible, auto audio-only triggers, reconnect succeeds < 10 s on short blackouts, no crash/ANR.
- **E2E (Maestro or Detox, dev build):** denied/blocked permissions, too-early countdown, join, remote joins, end, completed screen only after server says completed, review prompt. Backend runs against `FakeVideoProvider`.
- **Accessibility:** controls labelled with state, 44 pt targets, VoiceOver/TalkBack announcement for reconnect and degrade events, captions/transcript are out of scope.

### 7.3 Dashboard

- Vitest/`tsx --test` style (as the repo does) for hooks/mappers; **Playwright** with Chromium fake devices (`--use-fake-device-for-media-stream --use-fake-ui-for-media-stream`) for join, waiting room, end, multi-tab replacement, blocked-permission UI; Chrome network throttling and offline for reconnect.
- Cross-client test: Playwright professional ↔ scripted bot patient in the same room.

### 7.4 Operational

- Load test: N concurrent 1:1 rooms (LiveKit load tester) sized to 2× projected peak; token endpoint load; webhook burst.
- Observability: aggregate metrics only: join success/denial rate by reason, time-to-first-frame, reconnect rate, audio-only fallback rate, `expired` sessions/no-shows, webhook failures, provider API errors; alerts with no PHI. Provider status page subscription and a documented manual fallback ("switch to phone call") in the runbook.

## 8. Open questions for the user

1. **Duration:** what is the standard consultation length, and is it per speciality? Today the booking has no end time. May we copy the slot `end_time` into the booking (migration + backfill)? What grace after the end (proposed 15 min) and how early can people join (proposed 10 min)?
2. **Payment:** will payment (`is_paid`) land before the pilot? If not, may video be joinable unpaid for the pilot?
3. **Completion rule:** _decided for v1:_ professional "End" only, plus the sweeper expiring sessions past the window (§3.3). Open: should a timeout-based completion be added after the pilot, and can a patient dispute?
4. **No-shows:** what happens when the professional or patient does not appear (refund, rebook, penalties)? That decides `end_reason` handling and notifications.
5. **Audit home:** OK to add a separate `consultation_events` table with its own retention, rather than extending `auth_security_events` (which needs a policy change)?
6. **Retention:** what retention period do counsel/DPO want for call metadata and for clinical notes taken during calls? Any Nigerian medical-records rule that sets a minimum?
7. **Recording:** confirm "no recording in v1". If recording or AI transcription is wanted later: consent wording, who may access, retention.
8. **Figma:** the frame inventory in the shared notes lists the chat consultation frames but no video-call frames. Which Figma frames define the in-call screen, pre-call check and permissions states, so Phase 2 matches them? Do we have designs for lobby/reconnecting/audio-only states?
9. **Provider/legal:** is a BAA/DPA with LiveKit Cloud (Scale tier or Enterprise) acceptable, or is in-country hosting a hard requirement? Has the NDPC registration/cross-border mechanism been decided? Budget ceiling for the infra and for a dedicated low-end Android test set.
10. **Volume:** expected concurrent calls at launch and in 12 months (sizes plan tier, load tests, TURN capacity).
11. **Product scope:** instant "call now" consults, group calls (interpreter/guardian), in-call chat/file share, screen share, professional mobile app? These change the model (Phase 6).
12. **Chat consultation:** should `ChatConsultation` (also mock) reuse `consultation_sessions` with `channel = 'chat'` so one lifecycle, audit and completion rule covers both?
13. **Push provider:** Expo push service vs direct FCM/APNs (data-processing and cost implications); is an `timeSensitive` iOS entitlement acceptable?
14. **Tablet:** is the 600 pt column acceptable for calls in v1, or is full-bleed iPad/landscape a launch requirement?

## 9. Immediate next steps (if approved)

1. Approve the provider direction and answer Q1-Q5, Q8-Q9.
2. Start Phase 0: devops creates a LiveKit Cloud dev project; mobile engineer runs the SDK 58 dev-build spike; legal reviews DPA/BAA/NDPC; QA sources the low-end Android devices.
3. After the gate, open issues per phase and write `docs/06-video-consultations.md` as the executable contract.

## Sources

- [LiveKit pricing](https://livekit.com/pricing.md) and [billing docs](https://docs.livekit.io/deploy/admin/billing.md)
- [LiveKit Expo quickstart](https://docs.livekit.io/transport/sdk-platforms/expo/), [Expo guide for LiveKit](https://docs.expo.dev/guides/using-livekit/), [LiveKit Expo plugin](https://github.com/livekit/client-sdk-react-native-expo-plugin)
- [LiveKit regions](https://docs.livekit.io/deploy/admin/regions/) and [self-hosting](https://docs.livekit.io/transport/self-hosting.md)
- [Twilio Video FAQ](https://www.twilio.com/docs/video/faq) and [reversal of the EOL](https://bloggeek.me/twilio-programmable-video-back/)
- [Daily HIPAA docs](https://docs.daily.co/docs/guides/privacy-and-security/hipaa.md) and [Daily pricing](https://www.daily.co/pricing/video-sdk/)
- [Expo SDK 58 changelog](https://expo.dev/changelog/sdk-58) and [New Architecture guide](https://docs.expo.dev/guides/new-architecture)
- NDPA/GAID commentary: [Legal 500](https://www.legal500.com/developments/thought-leadership/cross-border-data-transfers-an-overview-of-legal-requirements-and-compliance-mechanisms-in-nigeria/), [Mondaq: telemedicine in Nigeria](https://www.mondaq.com/nigeria/government/1658476/telemedicine-practice-in-nigeria-navigating-compliance-data-protection-and-licensing)
