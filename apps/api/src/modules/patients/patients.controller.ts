import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { UserRole } from '@telehealth/shared';
import { PatientsService } from './patients.service';
import { CompleteOnboardingDto, UpdateProfileDto } from './dto/patients.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PhiAccessGuard } from '../../common/guards/phi-access.guard';
import { Roles, PhiAccess } from '../../common/decorators';
import { CurrentUser, ClientInfo } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '@telehealth/shared';

@Controller('patients')
@UseGuards(JwtAuthGuard, RolesGuard, PhiAccessGuard)
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Get('profile')
  @Roles(UserRole.PATIENT, UserRole.PROVIDER, UserRole.ADMIN)
  @PhiAccess('patient_profile')
  getProfile(@CurrentUser() user: JwtPayload) {
    const patientId = this.resolvePatientId(user);
    return this.patientsService.getProfile(patientId, user.sub);
  }

  @Post('onboarding')
  @Roles(UserRole.PATIENT)
  completeOnboarding(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CompleteOnboardingDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    if (!user.patientId) throw new ForbiddenException('Patient account required');
    return this.patientsService.completeOnboarding(user.patientId, user.sub, dto, clientInfo);
  }

  @Get('dashboard')
  @Roles(UserRole.PATIENT)
  @PhiAccess('patient_dashboard')
  getDashboard(@CurrentUser() user: JwtPayload) {
    if (!user.patientId) throw new ForbiddenException('Patient account required');
    return this.patientsService.getDashboard(user.patientId, user.sub);
  }

  @Patch('profile')
  @Roles(UserRole.PATIENT)
  @PhiAccess('patient_profile')
  updateProfile(
    @CurrentUser() user: JwtPayload,
    @Body() dto: UpdateProfileDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    if (!user.patientId) throw new ForbiddenException('Patient account required');
    return this.patientsService.updateProfile(user.patientId, user.sub, dto, clientInfo);
  }

  private resolvePatientId(user: JwtPayload): string {
    if (user.role === UserRole.PATIENT) {
      if (!user.patientId) throw new ForbiddenException('Patient account required');
      return user.patientId;
    }
    throw new ForbiddenException('Use provider or admin endpoints for other patient records');
  }
}
