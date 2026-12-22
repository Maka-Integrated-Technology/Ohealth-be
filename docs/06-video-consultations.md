# Video consultations

Status: **Foundation.** Sessions, authorization, token issuance, completion
and the LiveKit webhook are implemented and tested. The session sweeper, push
reminders and all client work are **Target** (see [Not built yet](#not-built-yet)).

This document is the contract for `src/modules/consultation`. The product plan
and open questions live in the (unmerged) video call plan; where this document
and the code disagree, fix one of them in the same change.

## What the server owns

The backend owns the consultation **session**: whether a call may start, who
may join, when, and what completes it. Clients never decide that a call
happened. The media provider (LiveKit) only knows an opaque room name and an
opaque participant identity. No names, emails, booking ids, specialities or
notes are sent to it.

## Provider boundary

`VideoProvider` (`providers/video-provider.port.ts`) is the only surface the
application uses: `ensureRoom`, `issueToken`, `isParticipantConnected`,
`verifyWebhook`, `removeParticipant`, `deleteRoom`. `LiveKitVideoProvider` implements it for LiveKit Cloud or a
self-hosted server (only the URL and keys differ). `ensureRoom` is called on
the first join of a session only (see [Tokens](#tokens)). `FakeVideoProvider` is used
in tests and local runs and is refused in production at boot.

Boot-time rules (`providers/video-provider.factory.ts`):

- `CONSULTATION_VIDEO_ENABLED` is `false` by default. While off, every
  consultation route returns `404` and the provider refuses all calls.
- When on, `LIVEKIT_URL` (must start with `wss://`), `LIVEKIT_API_KEY` and
  `LIVEKIT_API_SECRET` are required, or the process fails to start.
- `CONSULTATION_VIDEO_PROVIDER=fake` is rejected when `NODE_ENV=production`.
- `CONSULTATION_REQUIRE_PAYMENT` stays `false` until a payment flow sets
  `bookings.is_paid` (nothing sets it today).

The API key and secret live only in server configuration. They are never
returned, logged or stored in the database.

## Data model

Migration `1795600000000-ConsultationSessions`.

| Table                       | Purpose                                                                     |
| --------------------------- | --------------------------------------------------------------------------- |
| `consultation_sessions`     | One call for a booking: status, window, opaque room name.                   |
| `consultation_participants` | One row per party per session. Its id is the provider identity.             |
| `consultation_events`       | Append-only audit trail. Insert-only triggers block update/delete/truncate. |

- A booking has at most one open session (`UQ_consultation_sessions_open_booking`,
  partial unique on `scheduled`/`live`). Terminal sessions stay as history.
- `party` is derived from the booking relationship, never accepted from a
  request.
- `consultation_events` columns are an allowlist of identifiers, enumerated
  codes and timestamps. It never holds a token, room name, display name or free
  text. `booking_id` is deliberately not a foreign key so an immutable row never
  needs a cascading update.
- Consultation events are **not** written to `auth_security_events`, whose
  vocabulary and 24-month retention policy are authentication-only.

### Retention (proposed, needs DPO/legal approval before production)

| Data                                      | Proposed retention                                                   |
| ----------------------------------------- | -------------------------------------------------------------------- |
| `consultation_sessions` / `_participants` | Follows booking record retention; 24 months online, then de-identify |
| `consultation_events`                     | 24 months, mirroring `auth-security-retention.md`                    |
| Media (audio/video)                       | Not stored. Recording is not implemented and is off by design        |

No archive or purge procedure exists yet for these tables.

## Endpoints

Neither side accepts a request body. All routes sit under the API prefix.

| Route                                                               | Capability                 | Purpose                                    |
| ------------------------------------------------------------------- | -------------------------- | ------------------------------------------ |
| `GET  /bookings/:bookingId/consultation`                            | `PATIENT_BOOKINGS`         | Can the patient join? (server clock)       |
| `POST /bookings/:bookingId/consultation/join`                       | `PATIENT_BOOKINGS`         | Short-lived join token                     |
| `GET  /professionals/me/bookings/:bookingId/consultation`           | `PROFESSIONAL_OPERATIONAL` | Can the professional join?                 |
| `POST /professionals/me/bookings/:bookingId/consultation/join`      | `PROFESSIONAL_OPERATIONAL` | Short-lived join token                     |
| `POST /bookings/:bookingId/consultation/connected`                  | `PATIENT_BOOKINGS`         | Report connection; server verifies it      |
| `POST /professionals/me/bookings/:bookingId/consultation/connected` | `PROFESSIONAL_OPERATIONAL` | Report connection; server verifies it      |
| `POST /professionals/me/bookings/:bookingId/consultation/end`       | `PROFESSIONAL_OPERATIONAL` | End and (if eligible) complete the booking |

### Authorization

1. JWT and capability guards run first.
2. The booking is loaded with the actor's relationship **in the query**
   (`patient_id = user` or `professional.user_id = user`). A missing booking and
   someone else's booking return the same `404`. A user who is both sides of one
   booking is refused.
3. Under a row lock on the booking, `evaluateJoin` decides from server facts
   only (`consultation-access.policy.ts`): video booking, not completed, no
   terminal session, `confirmed` (never `pending`), paid when required, and
   inside the window. Order is fixed so the reason is stable as the clock moves.
4. Every refusal for a legitimate party is recorded as a `token_denied` event in
   the same transaction that decided it. Strangers produce no event (otherwise
   anyone could grow the table).

### Window

The booking stores a date and start time only. The window comes from the slot
it was booked from: the instant is computed by PostgreSQL from the slot's own
`time_zone`, never the server's zone. The join window opens 10 minutes before
the start and closes 15 minutes after the end. When the slot is gone
(`availability_id` is nullable) the platform zone and a 30-minute default are
used. These are policy constants in `consultation.constants.ts` pending product
confirmation.

### Tokens

- TTL 120 seconds: only enough to connect. Once connected, the LiveKit server
  pushes refreshed tokens to the client (`refresh_token` signal in the
  protocol) for resumes; a client that must rejoin after the TTL calls `join`
  again. Kept short because a token cannot be revoked.
- Grants: room join for exactly one room, subscribe, and publish restricted by
  `canPublishSources` to camera and microphone (no screen share). No room
  admin, create, list, record, ingress, hidden or metadata grants, and no data
  publishing (keeps health data out of the data channel).
- Identity is the participant row id, not the user id. The token carries no
  name, metadata or attributes.
- Room limits: `maxParticipants = 2`, `emptyTimeout` 120 s, `departureTimeout`
  120 s (`consultation.constants.ts`). They are sent both to `createRoom` and
  in the token's `roomConfig`, because removing a participant or deleting a
  room does not revoke an unexpired token, and a join can auto-create a
  missing room with default settings. With `roomConfig` an auto-created room
  still gets the cap. Whether the server applies `roomConfig` on auto-create
  has not been confirmed by a live test yet.
- The room is created (`ensureRoom`) on the **first join of a session** only:
  when no participant of the session has been issued a token yet
  (`join_count > 0`). A provider error there is a `503`. Later joins and
  rejoins do not call the room API at all, so a room API outage cannot block
  a reconnect; they rely on the token's `roomConfig`.
- Deployment: turn room auto-create off where possible (self-hosted
  `room.auto_create: false`; LiveKit Cloud: verify whether an equivalent
  exists). The backend then must create the room before issuing tokens, which
  the first-join rule does. With auto-create off, a rejoin after the room was
  reaped (everyone gone longer than `departureTimeout`) fails to connect until
  rejoins re-ensure the room; decide this before turning auto-create off.
- A second join by the same party reuses the identity, so the provider
  disconnects the earlier connection.
- At most 10 tokens per participant per rolling minute (`429`, `rate_limited`).
  This counts durable `token_issued` events, so it fails closed if the database
  is unavailable and holds across server instances.
- The token is returned only after its `token_issued` event is durable. If the
  provider fails, the caller gets `503`, a `failed` event is recorded, and no
  token is issued.

### Completion

Only the server completes a booking, and only the professional ends a call.
In v1 this is the **single** completion path; the planned sweeper only expires
sessions past the join window. There is no minimum-attendance timer, and
provider webhooks are recorded as presence hints only: they never complete a
booking.

- Professional has joined and the patient's connection was confirmed (see
  [Connection evidence](#connection-evidence)): session `ended`
  (`completed_by_professional`) and the booking becomes `completed`, in one
  transaction with the event.
- Professional has joined but the patient never had a confirmed connection
  (a token alone does not count): session `expired`
  (`patient_no_show`); the booking stays `confirmed` for a human or refund
  decision.
- Ending before the professional joined, or with no session, is `409`.
- Idempotent: ending an ended session returns the current state.
- After commit the room is deleted (best effort), which disconnects everyone
  in it.

**After End:** a JWT cannot be revoked, so a token issued in the last 120
seconds can still connect and the provider may auto-create the room (with the
token's 2-participant cap). The [webhook](#livekit-webhook) closes that: on
`room_started` or `participant_joined` for a terminal session it removes the
participant and deletes the room. What remains is the webhook's delivery
latency (seconds), during which nothing is recorded as attendance because the
session is terminal; and if the webhook is not registered or failing, the
window is back to up to 120 seconds.

Patients leaving never complete anything. The patient's "Consultation
completed" screen must render `state: "completed"` from `GET …/consultation`,
not navigate locally.

## Connection evidence

A token is not attendance. After connecting, each client calls
`POST …/consultation/connected`. The server asks the provider
(`isParticipantConnected`, LiveKit `getParticipant`, state `JOINED`/`ACTIVE`)
whether that participant identity is in the room. Only then does it set
`consultation_participants.first_joined_at` and record `participant_connected`.
A participant the provider does not see gets `409 not_connected` (recorded as
`denied`); a provider failure gets `503` and changes nothing. Idempotent.

**`scheduled → live`:** under the booking lock, the first time both parties
have a confirmed connection, the session becomes `live`, `started_at` is set and
a `session_started` event is recorded. `live` does not complete anything.

A client that never calls `connected` (crash, old build) is treated as not
having attended. Webhooks deliberately do not set this evidence.

## Status response

`state` is one of `unavailable`, `upcoming`, `open`, `in_progress`,
`completed`, `closed`, with `can_join`, `reason`, `opens_at`, `closes_at` and
`session_status`. Clients must not do date maths; the server clock is
authoritative.

## LiveKit webhook

`POST /webhooks/livekit` (under the API prefix). It is not part of the client
API contract (excluded from OpenAPI).

- **Authentication:** public to the JWT guard; authenticated only by LiveKit's
  signature. `WebhookReceiver` (livekit-server-sdk) checks the `Authorization`
  JWT (issuer = `LIVEKIT_API_KEY`, HS256 with `LIVEKIT_API_SECRET`, expiry)
  and that its `sha256` claim matches the **raw** body. Raw-body capture
  (`webhooks/raw-body.middleware.ts`, max 64 KiB) is bound to this route only;
  every other route keeps Nest's JSON/urlencoded parsing. LiveKit posts
  `application/webhook+json`, which the global JSON parser does not consume.
- **Rejection:** missing, invalid, tampered or stale signature gives a bare
  `401`. No audit row is written (an unauthenticated caller must not be able to
  grow the table); only a log line with no payload.
- **Trusted fields:** event id, room name and participant identity. Nothing
  else in the payload is read.
- **Unknown rooms** and unhandled event kinds: `200`, nothing written.
- **Idempotent:** a known `provider_event_id` is a `200` no-op; the unique
  index on `consultation_events.provider_event_id` is the final guard.
- **Behaviour:** `room_started`/`participant_joined` for a terminal session
  (ended, expired, cancelled, failed) removes the participant (when an identity
  is present) and deletes the room, then records `room_closed_after_end`.
  Otherwise the four events are recorded as `provider_room_started`,
  `provider_participant_joined`, `provider_participant_left`,
  `provider_room_finished`. The webhook never completes a booking, never marks
  a session `live` and never sets attendance.
- **Failure:** if deleting the room fails the response is `500` and no row is
  written, so LiveKit's retry repeats the close. A room or participant that is
  already gone counts as success.

### Registering the webhook

The URL must be publicly reachable over HTTPS (not `localhost`; use a tunnel or
staging for development): `https://<api-host>/<API_PREFIX>/webhooks/livekit`.
It is signed with the same API key and secret the backend already uses.

- **LiveKit Cloud:** project settings → Webhooks → add the URL and select the
  key the backend uses (verify the current dashboard wording). Cloud sends all
  event types; the backend ignores everything except `room_started`,
  `participant_joined`, `participant_left` and `room_finished`.
- **Self-hosted:** in the server config,

  ```yaml
  webhook:
    api_key: <LIVEKIT_API_KEY>
    urls:
      - https://<api-host>/<API_PREFIX>/webhooks/livekit
  ```

The handler must be tested live against a real LiveKit project before relying
on it; unit tests sign requests with the SDK's own token format, not with a
LiveKit server.

## Data protection and logging

- The consultation tables hold identifiers, timestamps and status only. They
  contain no clinical content.
- Logs carry session and booking ids and error text only. Never log a token, a
  room name, or the provider key or secret.
- LiveKit media is encrypted in transit but terminates at the media server. It
  is **not** end-to-end encrypted and must not be described as such.
- The provider is a sub-processor. A DPA, the cross-border mechanism and a BAA
  decision are required before real patients use this (see the plan).

## Not built yet

| Item                                                                                             | Status |
| ------------------------------------------------------------------------------------------------ | ------ |
| Session sweeper (expire past `join_closes_at`, no-shows)                                         | Target |
| Cancelling a session when its booking is cancelled                                               | Target |
| Presence from webhooks (left/rejoined; today only client-reported, provider-verified connection) | Target |
| Push reminders and device tokens                                                                 | Target |
| Booking `end_time`/`duration` columns (window uses the slot today)                               | Target |
| Archive/purge procedure for consultation tables                                                  | Target |
| Mobile and dashboard clients                                                                     | Target |

Until the sweeper and cancellation hook exist, a cancelled booking is refused
at the next join (`not_confirmed`) and any outstanding token expires within two
minutes, but an already-connected participant is not removed.

## Verification

- `src/modules/consultation/*.spec.ts`: join policy decision table (boundaries,
  statuses, payment flag), provider factory rules, LiveKit token grants
  (camera/microphone sources only, no admin/record/hidden grants, no name or
  metadata, `roomConfig` limits, TTL 120 s, presence state mapping).
- `src/modules/consultation/consultation.service.spec.ts` (no database):
  authorization matrix, first join versus rejoin, connection evidence, the
  `live` transition, End by the professional only, no-show handling.
- `src/database/tests/consultation-sessions.integration.spec.ts` (needs
  `PG_INTEGRATION_URL`): real PostgreSQL. Covers join and rejoin, concurrent
  joins creating one session, stranger and wrong-professional `404`, every
  refusal reason with its audit event, window boundaries, rate limit, provider
  outage, room created on the first join only, rejoin while the room API is
  failing, retry of the room after a failed first join, status, ending and idempotency, completion versus no-show, the
  one-open-session index, immutable audit events, no secrets in event columns,
  and the migration's revert and re-apply.
