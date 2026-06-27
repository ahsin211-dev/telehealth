import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { UserRole } from '@telehealth/shared';
import { ProvidersService } from './providers.service';
import { UpdateAvailabilityDto } from './dto/providers.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PhiAccessGuard } from '../../common/guards/phi-access.guard';
import { Roles, PhiAccess } from '../../common/decorators';
import { CurrentUser, ClientInfo } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '@telehealth/shared';

@Controller('providers')
@UseGuards(JwtAuthGuard, RolesGuard, PhiAccessGuard)
@Roles(UserRole.PROVIDER)
export class ProvidersController {
  constructor(private readonly providersService: ProvidersService) {}

  @Get('patients')
  getAssignedPatients(@CurrentUser() user: JwtPayload) {
    if (!user.providerId) throw new ForbiddenException('Provider account required');
    return this.providersService.getAssignedPatients(user.providerId, user.sub);
  }

  @Get('patients/:patientId/chart')
  @PhiAccess('patient_chart')
  getPatientChart(
    @Param('patientId') patientId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    if (!user.providerId) throw new ForbiddenException('Provider account required');
    return this.providersService.getPatientChart(patientId, user.providerId, user.sub);
  }

  @Get('consultations/queue')
  getConsultationQueue(@CurrentUser() user: JwtPayload) {
    if (!user.providerId) throw new ForbiddenException('Provider account required');
    return this.providersService.getConsultationQueue(user.providerId, user.sub);
  }

  @Patch('availability')
  updateAvailability(
    @CurrentUser() user: JwtPayload,
    @Body() dto: UpdateAvailabilityDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    if (!user.providerId) throw new ForbiddenException('Provider account required');
    return this.providersService.updateAvailability(user.providerId, user.sub, dto, clientInfo);
  }
}
