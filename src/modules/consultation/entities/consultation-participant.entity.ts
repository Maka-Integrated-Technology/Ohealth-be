import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';

import { BaseEntity } from '../../../entities/base-entity';
import { User } from '../../user/entities/user.entity';
import { ConsultationParty } from '../consultation.enums';

import { ConsultationSession } from './consultation-session.entity';

/**
 * One row per party per session. `party` is derived on the server from the
 * booking relationship, never from the request. The row id doubles as the
 * provider identity so no user id leaves our system.
 */
@Unique('UQ_consultation_participants_session_party', ['session_id', 'party'])
@Index('IDX_consultation_participants_user_id', ['user_id'])
@Entity('consultation_participants')
export class ConsultationParticipant extends BaseEntity {
  @ManyToOne(() => ConsultationSession)
  @JoinColumn({ name: 'session_id' })
  session: ConsultationSession;

  @Column({ name: 'session_id' })
  session_id: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'user_id' })
  user_id: string;

  @Column({ type: 'varchar', length: 16 })
  party: ConsultationParty;

  @Column({
    name: 'first_joined_at',
    type: 'timestamp with time zone',
    nullable: true,
  })
  first_joined_at: Date | null;

  @Column({
    name: 'last_token_issued_at',
    type: 'timestamp with time zone',
    nullable: true,
  })
  last_token_issued_at: Date | null;

  @Column({ name: 'join_count', type: 'integer', default: 0 })
  join_count: number;
}
