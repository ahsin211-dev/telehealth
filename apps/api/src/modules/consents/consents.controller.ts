import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { UserRole } from '@telehealth/shared';
import { ConsentsService } from './consents.service';
import { SignConsentDto } from './dto/consents.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PhiAccessGuard } from '../../common/guards/phi-access.guard';
import { Roles, PhiAccess } from '../../common/decorators';
import { CurrentUser, ClientInfo } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '@telehealth/shared';

@Controller('consents')
@UseGuards(JwtAuthGuard, RolesGuard, PhiAccessGuard)
export class ConsentsController {
  constructor(private readonly consentsService: ConsentsService) {}

  @Get('required')
  @Roles(UserRole.PATIENT)
  getRequiredConsents(@CurrentUser() user: JwtPayload) {
    if (!user.patientId) throw new ForbiddenException('Patient account required');
    return this.consentsService.getRequiredConsents(user.patientId);
  }

  @Post('sign')
  @Roles(UserRole.PATIENT)
  signConsent(
    @CurrentUser() user: JwtPayload,
    @Body() dto: SignConsentDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    if (!user.patientId) throw new ForbiddenException('Patient account required');
    return this.consentsService.signConsent(user.patientId, user.sub, dto, clientInfo);
  }

  @Get('patient/:patientId')
  @Roles(UserRole.PATIENT, UserRole.PROVIDER, UserRole.ADMIN)
  @PhiAccess('patient_consent')
  getPatientConsents(
    @Param('patientId') patientId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.consentsService.getPatientConsents(patientId, user.sub);
  }
}
