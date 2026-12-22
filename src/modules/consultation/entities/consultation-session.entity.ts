import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { BaseEntity } from '../../../entities/base-entity';
import { Booking } from '../../booking/entities/booking.entity';
import {
  ConsultationChannel,
  ConsultationEndReason,
  ConsultationSessionStatus,
} from '../consultation.enums';

/**
 * The server's record of one consultation call. Authorization, lifecycle and
 * completion live here; the media provider only knows an opaque room name.
 */
@Index('IDX_consultation_sessions_booking_id', ['booking_id', 'created_at'])
@Entity('consultation_sessions')
export class ConsultationSession extends BaseEntity {
  @ManyToOne(() => Booking)
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @Column({ name: 'booking_id' })
  booking_id: string;

  @Column({
    type: 'varchar',
    length: 16,
    default: ConsultationChannel.VIDEO,
  })
  channel: ConsultationChannel;

  @Column({ type: 'varchar', length: 32 })
  provider: string;

  /** Random and opaque: no names, booking ids or specialities in it. */
  @Column({ name: 'provider_room_name', type: 'varchar', length: 64 })
  provider_room_name: string;

  @Column({
    type: 'varchar',
    length: 16,
    default: ConsultationSessionStatus.SCHEDULED,
  })
  status: ConsultationSessionStatus;

  @Column({ name: 'scheduled_start_at', type: 'timestamp with time zone' })
  scheduled_start_at: Date;

  @Column({ name: 'scheduled_end_at', type: 'timestamp with time zone' })
  scheduled_end_at: Date;

  @Column({ name: 'join_opens_at', type: 'timestamp with time zone' })
  join_opens_at: Date;

  @Column({ name: 'join_closes_at', type: 'timestamp with time zone' })
  join_closes_at: Date;

  @Column({
    name: 'started_at',
    type: 'timestamp with time zone',
    nullable: true,
  })
  started_at: Date | null;

  @Column({
    name: 'ended_at',
    type: 'timestamp with time zone',
    nullable: true,
  })
  ended_at: Date | null;

  @Column({ name: 'end_reason', type: 'varchar', length: 32, nullable: true })
  end_reason: ConsultationEndReason | null;
}
