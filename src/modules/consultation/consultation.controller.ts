import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { IRequestWithUser } from '../../common/types';
import { AuthCapability } from '../auth/context/auth-capability';
import { RequireCapabilities } from '../auth/decorators/capabilities.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CapabilitiesGuard } from '../auth/guards/capabilities.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { ConsultationService } from './consultation.service';
import {
  ConsultationStatusResponseDto,
  JoinConsultationResponseDto,
} from './dto/consultation-response.dto';

/**
 * Neither controller accepts a body. The party, room and identity are all
 * derived on the server from the authenticated user and the booking.
 */
@ApiTags('Consultations')
@Controller('bookings/:bookingId/consultation')
@UseGuards(JwtAuthGuard, CapabilitiesGuard)
@RequireCapabilities(AuthCapability.PATIENT_BOOKINGS)
@ApiBearerAuth()
@ApiParam({ name: 'bookingId', description: 'Booking UUID' })
export class PatientConsultationController {
  constructor(private readonly consultationService: ConsultationService) {}

  @Get()
  @ApiOperation({
    summary: 'Whether the patient can join this booking’s video consultation',
  })
  @ApiResponse({ status: 200, type: ConsultationStatusResponseDto })
  getStatus(
    @CurrentUser() user: IRequestWithUser['user'],
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ): Promise<ConsultationStatusResponseDto> {
    return this.consultationService.getPatientStatus(user.id, bookingId);
  }

  @Post('join')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get a short-lived token to join the video consultation',
  })
  @ApiResponse({ status: 200, type: JoinConsultationResponseDto })
  @ApiResponse({ status: 409, description: 'Not joinable right now' })
  join(
    @CurrentUser() user: IRequestWithUser['user'],
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ): Promise<JoinConsultationResponseDto> {
    return this.consultationService.joinAsPatient(user.id, bookingId);
  }

  @Post('connected')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Report that the client connected; the server confirms it with the video provider',
  })
  @ApiResponse({ status: 200, type: ConsultationStatusResponseDto })
  @ApiResponse({ status: 409, description: 'Not connected to the call' })
  connected(
    @CurrentUser() user: IRequestWithUser['user'],
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ): Promise<ConsultationStatusResponseDto> {
    return this.consultationService.confirmConnectedAsPatient(
      user.id,
      bookingId,
    );
  }
}

@ApiTags('Consultations')
@Controller('professionals/me/bookings/:bookingId/consultation')
@UseGuards(JwtAuthGuard, CapabilitiesGuard)
@RequireCapabilities(AuthCapability.PROFESSIONAL_OPERATIONAL)
@ApiBearerAuth()
@ApiParam({ name: 'bookingId', description: 'Booking UUID' })
export class ProfessionalConsultationController {
  constructor(private readonly consultationService: ConsultationService) {}

  @Get()
  @ApiOperation({
    summary: 'Whether the professional can join this video consultation',
  })
  @ApiResponse({ status: 200, type: ConsultationStatusResponseDto })
  getStatus(
    @CurrentUser() user: IRequestWithUser['user'],
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ): Promise<ConsultationStatusResponseDto> {
    return this.consultationService.getProfessionalStatus(user.id, bookingId);
  }

  @Post('join')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get a short-lived token to join the video consultation',
  })
  @ApiResponse({ status: 200, type: JoinConsultationResponseDto })
  @ApiResponse({ status: 409, description: 'Not joinable right now' })
  join(
    @CurrentUser() user: IRequestWithUser['user'],
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ): Promise<JoinConsultationResponseDto> {
    return this.consultationService.joinAsProfessional(user.id, bookingId);
  }

  @Post('connected')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Report that the client connected; the server confirms it with the video provider',
  })
  @ApiResponse({ status: 200, type: ConsultationStatusResponseDto })
  @ApiResponse({ status: 409, description: 'Not connected to the call' })
  connected(
    @CurrentUser() user: IRequestWithUser['user'],
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ): Promise<ConsultationStatusResponseDto> {
    return this.consultationService.confirmConnectedAsProfessional(
      user.id,
      bookingId,
    );
  }

  @Post('end')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'End the consultation. Only the professional can complete it.',
  })
  @ApiResponse({ status: 200, type: ConsultationStatusResponseDto })
  @ApiResponse({ status: 409, description: 'No active consultation' })
  end(
    @CurrentUser() user: IRequestWithUser['user'],
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ): Promise<ConsultationStatusResponseDto> {
    return this.consultationService.endAsProfessional(user.id, bookingId);
  }
}
