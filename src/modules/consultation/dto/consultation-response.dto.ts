import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { ConsultationState } from '../consultation-access.policy';
import {
  ConsultationParty,
  ConsultationReason,
  ConsultationSessionStatus,
} from '../consultation.enums';

export class ConsultationSessionSummaryDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ enum: ConsultationSessionStatus })
  status: ConsultationSessionStatus;

  @ApiProperty({ description: 'Earliest instant either party may join.' })
  opens_at: string;

  @ApiProperty({ description: 'Last instant either party may join.' })
  closes_at: string;
}

export class JoinConsultationResponseDto {
  @ApiProperty({ description: 'Media server URL the client connects to.' })
  url: string;

  @ApiProperty({
    description:
      'Short-lived single-room join token. Never log it or store it on the device.',
  })
  token: string;

  @ApiProperty({ description: 'When the token stops being accepted.' })
  expires_at: string;

  @ApiProperty({
    enum: ConsultationParty,
    description: 'Derived by the server from the booking, never requested.',
  })
  party: ConsultationParty;

  @ApiProperty({ type: ConsultationSessionSummaryDto })
  session: ConsultationSessionSummaryDto;
}

export class ConsultationStatusResponseDto {
  @ApiProperty()
  booking_id: string;

  @ApiProperty({
    enum: [
      'unavailable',
      'upcoming',
      'open',
      'in_progress',
      'completed',
      'closed',
    ],
  })
  state: ConsultationState;

  @ApiProperty({
    description:
      'Computed from the server clock. Clients must not do date maths.',
  })
  can_join: boolean;

  @ApiPropertyOptional({ enum: ConsultationReason, nullable: true })
  reason: ConsultationReason | null;

  @ApiProperty()
  opens_at: string;

  @ApiProperty()
  closes_at: string;

  @ApiPropertyOptional({ enum: ConsultationSessionStatus, nullable: true })
  session_status: ConsultationSessionStatus | null;
}
