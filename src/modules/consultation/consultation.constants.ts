/**
 * Consultation policy defaults. These are the values proposed in the video
 * consultation plan; they stay constants until product confirms them, at which
 * point they can move to configuration without touching callers.
 */

/** How long before the scheduled start either party may join. */
export const CONSULTATION_JOIN_OPENS_BEFORE_MINUTES = 10;

/** How long after the scheduled end the room stays joinable. */
export const CONSULTATION_JOIN_GRACE_MINUTES = 15;

/**
 * Used when a booking has no usable slot (the availability link is nullable
 * and the booking itself stores no end time).
 */
export const CONSULTATION_DEFAULT_DURATION_MINUTES = 30;

/**
 * A provider token only has to cover connecting. Once connected, the LiveKit
 * server pushes refreshed tokens to the client (`refresh_token` signal) for
 * resumes; a full rejoin after expiry calls the join endpoint again. Kept
 * short because a token cannot be revoked: after End it can still connect
 * (and auto-create the room) until it expires.
 */
export const CONSULTATION_TOKEN_TTL_SECONDS = 120;

/** Token requests allowed per participant per rolling minute. */
export const CONSULTATION_TOKEN_MAX_PER_MINUTE = 10;

/** 1:1 consultations. A third party needs an explicit product decision. */
export const CONSULTATION_MAX_PARTICIPANTS = 2;

/**
 * Seconds a provider room survives before anyone joins it. Matches the token
 * TTL: a token that can still connect has a room to connect to.
 */
export const CONSULTATION_ROOM_EMPTY_TIMEOUT_SECONDS = 120;

/**
 * Seconds a provider room survives after the last participant leaves, so a
 * short drop can reconnect to the same room.
 */
export const CONSULTATION_ROOM_DEPARTURE_TIMEOUT_SECONDS = 120;

export const CONSULTATION_ROOM_NAME_PREFIX = 'oh_';
