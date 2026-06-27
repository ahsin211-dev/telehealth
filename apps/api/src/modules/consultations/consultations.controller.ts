import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { UserRole } from '@telehealth/shared';
import { ConsultationsService } from './consultations.service';
import {
  CreateConsultationDto,
  UpdateConsultationStatusDto,
  AddClinicalNoteDto,
  ApprovePrescriptionDto,
} from './dto/consultations.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PhiAccessGuard } from '../../common/guards/phi-access.guard';
import { Roles, PhiAccess } from '../../common/decorators';
import { CurrentUser, ClientInfo } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '@telehealth/shared';

@Controller('consultations')
@UseGuards(JwtAuthGuard, RolesGuard, PhiAccessGuard)
export class ConsultationsController {
  constructor(private readonly consultationsService: ConsultationsService) {}

  @Post()
  @Roles(UserRole.PATIENT, UserRole.PROVIDER)
  createConsultation(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateConsultationDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    const patientId = user.patientId;
    if (!patientId) throw new ForbiddenException('Patient account required');
    return this.consultationsService.createConsultation(patientId, user.sub, dto, clientInfo);
  }

  @Get(':id')
  @Roles(UserRole.PATIENT, UserRole.PROVIDER, UserRole.ADMIN)
  @PhiAccess('consultation')
  getConsultation(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.consultationsService.getConsultation(id, user.sub);
  }

  @Patch(':id/status')
  @Roles(UserRole.PROVIDER)
  updateStatus(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @Body() dto: UpdateConsultationStatusDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    return this.consultationsService.updateStatus(id, user.sub, dto, clientInfo);
  }

  @Post(':id/notes')
  @Roles(UserRole.PROVIDER)
  addClinicalNote(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @Body() dto: AddClinicalNoteDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    if (!user.providerId) throw new ForbiddenException('Provider account required');
    return this.consultationsService.addClinicalNote(id, user.providerId, user.sub, dto, clientInfo);
  }

  @Post(':id/prescriptions/approve')
  @Roles(UserRole.PROVIDER)
  approvePrescription(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @Body() dto: ApprovePrescriptionDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    if (!user.providerId) throw new ForbiddenException('Provider account required');
    return this.consultationsService.approvePrescription(
      id,
      user.providerId,
      user.sub,
      dto,
      clientInfo,
    );
  }
}
