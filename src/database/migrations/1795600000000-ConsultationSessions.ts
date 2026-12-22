import { MigrationInterface, QueryRunner } from 'typeorm';

export class ConsultationSessions1795600000000 implements MigrationInterface {
  name = 'ConsultationSessions1795600000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "consultation_sessions" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "booking_id" uuid NOT NULL REFERENCES "bookings" ("id"),
        "channel" character varying(16) NOT NULL DEFAULT 'video',
        "provider" character varying(32) NOT NULL,
        "provider_room_name" character varying(64) NOT NULL,
        "status" character varying(16) NOT NULL DEFAULT 'scheduled',
        "scheduled_start_at" TIMESTAMP WITH TIME ZONE NOT NULL,
        "scheduled_end_at" TIMESTAMP WITH TIME ZONE NOT NULL,
        "join_opens_at" TIMESTAMP WITH TIME ZONE NOT NULL,
        "join_closes_at" TIMESTAMP WITH TIME ZONE NOT NULL,
        "started_at" TIMESTAMP WITH TIME ZONE,
        "ended_at" TIMESTAMP WITH TIME ZONE,
        "end_reason" character varying(32),
        CONSTRAINT "UQ_consultation_sessions_room_name" UNIQUE ("provider_room_name"),
        CONSTRAINT "CHK_consultation_sessions_channel"
          CHECK ("channel" IN ('video')),
        CONSTRAINT "CHK_consultation_sessions_status"
          CHECK ("status" IN ('scheduled', 'live', 'ended', 'expired', 'cancelled', 'failed')),
        CONSTRAINT "CHK_consultation_sessions_end_reason"
          CHECK ("end_reason" IS NULL OR "end_reason" IN (
            'completed_by_professional', 'professional_no_show', 'patient_no_show',
            'window_elapsed', 'cancelled', 'provider_failure'
          )),
        CONSTRAINT "CHK_consultation_sessions_window"
          CHECK ("join_opens_at" < "join_closes_at" AND "scheduled_start_at" < "scheduled_end_at"),
        CONSTRAINT "CHK_consultation_sessions_terminal_has_end"
          CHECK (("status" IN ('scheduled', 'live')) = ("ended_at" IS NULL))
      )
    `);
    // A booking has at most one session that can still be joined. Terminal
    // sessions stay as history.
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_consultation_sessions_open_booking"
      ON "consultation_sessions" ("booking_id")
      WHERE "status" IN ('scheduled', 'live')
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_consultation_sessions_booking_id"
      ON "consultation_sessions" ("booking_id", "created_at" DESC)
    `);
    // Supports the future sweeper that expires sessions past their window.
    await queryRunner.query(`
      CREATE INDEX "IDX_consultation_sessions_open_closes_at"
      ON "consultation_sessions" ("join_closes_at")
      WHERE "status" IN ('scheduled', 'live')
    `);

    await queryRunner.query(`
      CREATE TABLE "consultation_participants" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "session_id" uuid NOT NULL REFERENCES "consultation_sessions" ("id"),
        "user_id" uuid NOT NULL REFERENCES "users" ("id"),
        "party" character varying(16) NOT NULL,
        "first_joined_at" TIMESTAMP WITH TIME ZONE,
        "last_token_issued_at" TIMESTAMP WITH TIME ZONE,
        "join_count" integer NOT NULL DEFAULT 0,
        CONSTRAINT "UQ_consultation_participants_session_party" UNIQUE ("session_id", "party"),
        CONSTRAINT "CHK_consultation_participants_party"
          CHECK ("party" IN ('patient', 'professional')),
        CONSTRAINT "CHK_consultation_participants_join_count"
          CHECK ("join_count" >= 0)
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_consultation_participants_user_id"
      ON "consultation_participants" ("user_id")
    `);

    // Append-only. Allowlisted columns only: identifiers, enumerated codes and
    // timestamps. Never a token, room name, display name or free text.
    // booking_id is deliberately not a foreign key so the immutable row never
    // needs a cascading update.
    await queryRunner.query(`
      CREATE TABLE "consultation_events" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "occurred_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "session_id" uuid REFERENCES "consultation_sessions" ("id"),
        "booking_id" uuid NOT NULL,
        "participant_id" uuid REFERENCES "consultation_participants" ("id"),
        "actor_user_id" uuid,
        "event_type" character varying(32) NOT NULL,
        "outcome" character varying(16) NOT NULL,
        "reason_code" character varying(32),
        "request_source" character varying(16) NOT NULL DEFAULT 'api',
        "provider_event_id" character varying(128),
        CONSTRAINT "UQ_consultation_events_provider_event_id" UNIQUE ("provider_event_id"),
        CONSTRAINT "CHK_consultation_events_event_type"
          CHECK ("event_type" IN (
            'session_created', 'token_issued', 'token_denied',
            'participant_connected', 'session_started',
            'provider_room_started', 'provider_room_finished',
            'provider_participant_joined', 'provider_participant_left',
            'room_closed_after_end',
            'session_ended', 'session_expired', 'session_cancelled'
          )),
        CONSTRAINT "CHK_consultation_events_outcome"
          CHECK ("outcome" IN ('succeeded', 'denied', 'failed')),
        CONSTRAINT "CHK_consultation_events_reason_code"
          CHECK ("reason_code" IS NULL OR "reason_code" IN (
            'not_video', 'not_confirmed', 'unpaid', 'too_early', 'window_closed',
            'session_ended', 'rate_limited', 'provider_unavailable',
            'no_active_session', 'not_connected',
            'completed_by_professional', 'patient_no_show',
            'window_elapsed', 'cancelled'
          )),
        CONSTRAINT "CHK_consultation_events_request_source"
          CHECK ("request_source" IN ('web', 'mobile', 'api', 'provider'))
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_consultation_events_session_id"
      ON "consultation_events" ("session_id", "occurred_at")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_consultation_events_booking_id"
      ON "consultation_events" ("booking_id", "occurred_at")
    `);
    // Token-issuance rate limit reads recent events for one participant.
    await queryRunner.query(`
      CREATE INDEX "IDX_consultation_events_participant_recent"
      ON "consultation_events" ("participant_id", "event_type", "occurred_at" DESC)
      WHERE "participant_id" IS NOT NULL
    `);

    await queryRunner.query(`
      CREATE FUNCTION "reject_consultation_event_mutation"()
      RETURNS trigger AS $$
      BEGIN
        RAISE EXCEPTION 'Consultation events are immutable';
      END;
      $$ LANGUAGE plpgsql
    `);
    await queryRunner.query(`
      CREATE TRIGGER "TRG_consultation_events_no_update_delete"
      BEFORE UPDATE OR DELETE ON "consultation_events"
      FOR EACH ROW EXECUTE FUNCTION "reject_consultation_event_mutation"()
    `);
    await queryRunner.query(`
      CREATE TRIGGER "TRG_consultation_events_no_truncate"
      BEFORE TRUNCATE ON "consultation_events"
      FOR EACH STATEMENT EXECUTE FUNCTION "reject_consultation_event_mutation"()
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP TRIGGER "TRG_consultation_events_no_truncate" ON "consultation_events"`,
    );
    await queryRunner.query(
      `DROP TRIGGER "TRG_consultation_events_no_update_delete" ON "consultation_events"`,
    );
    await queryRunner.query(
      `DROP FUNCTION "reject_consultation_event_mutation"()`,
    );
    await queryRunner.query(`DROP TABLE "consultation_events"`);
    await queryRunner.query(`DROP TABLE "consultation_participants"`);
    await queryRunner.query(`DROP TABLE "consultation_sessions"`);
  }
}
