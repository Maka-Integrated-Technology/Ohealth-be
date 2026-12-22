import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

import {
  ConsultationEventOutcome,
  ConsultationEventType,
  ConsultationReason,
  ConsultationRequestSource,
} from '../consultation.enums';

/**
 * Append-only audit trail for consultations. Insert-only triggers enforce
 * this in the database. Columns are an allowlist of identifiers, enumerated
 * codes and timestamps: no tokens, room names, display names or free text.
 * It is separate from `auth_security_events`, whose vocabulary and retention
 * policy are authentication-only.
 */
@Entity('consultation_events')
export class ConsultationEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'occurred_at',
    type: 'timestamp with time zone',
    default: () => 'now()',
  })
  occurred_at: Date;

  @Column({ name: 'session_id', type: 'uuid', nullable: true })
  session_id: string | null;

  /** Plain identifier, not a foreign key, so audit rows never cascade. */
  @Column({ name: 'booking_id', type: 'uuid' })
  booking_id: string;

  @Column({ name: 'participant_id', type: 'uuid', nullable: true })
  participant_id: string | null;

  @Column({ name: 'actor_user_id', type: 'uuid', nullable: true })
  actor_user_id: string | null;

  @Column({ name: 'event_type', type: 'varchar', length: 32 })
  event_type: ConsultationEventType;

  @Column({ type: 'varchar', length: 16 })
  outcome: ConsultationEventOutcome;

  @Column({ name: 'reason_code', type: 'varchar', length: 32, nullable: true })
  reason_code: ConsultationReason | null;

  @Column({
    name: 'request_source',
    type: 'varchar',
    length: 16,
    default: ConsultationRequestSource.API,
  })
  request_source: ConsultationRequestSource;

  @Column({
    name: 'provider_event_id',
    type: 'varchar',
    length: 128,
    nullable: true,
  })
  provider_event_id: string | null;
}
