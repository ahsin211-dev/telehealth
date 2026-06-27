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
import { IntakeService } from './intake.service';
import { SubmitIntakeDto, ReviewIntakeDto } from './dto/intake.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PhiAccessGuard } from '../../common/guards/phi-access.guard';
import { Roles, PhiAccess } from '../../common/decorators';
import { CurrentUser, ClientInfo } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '@telehealth/shared';

@Controller('intake')
@UseGuards(JwtAuthGuard, RolesGuard, PhiAccessGuard)
export class IntakeController {
  constructor(private readonly intakeService: IntakeService) {}

  @Get('form')
  @Roles(UserRole.PATIENT, UserRole.PROVIDER, UserRole.ADMIN)
  getActiveForm() {
    return this.intakeService.getActiveForm();
  }

  @Post('submit')
  @Roles(UserRole.PATIENT)
  submitIntake(
    @CurrentUser() user: JwtPayload,
    @Body() dto: SubmitIntakeDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    if (!user.patientId) throw new ForbiddenException('Patient account required');
    return this.intakeService.submitIntake(user.patientId, user.sub, dto, clientInfo);
  }

  @Get('patient/:patientId')
  @Roles(UserRole.PATIENT, UserRole.PROVIDER, UserRole.ADMIN)
  @PhiAccess('intake_answer')
  getPatientIntake(
    @Param('patientId') patientId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.intakeService.getPatientIntake(patientId, user.sub);
  }

  @Patch(':intakeId/review')
  @Roles(UserRole.PROVIDER)
  reviewIntake(
    @Param('intakeId') intakeId: string,
    @CurrentUser() user: JwtPayload,
    @Body() dto: ReviewIntakeDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    if (!user.providerId) throw new ForbiddenException('Provider account required');
    return this.intakeService.reviewIntake(
      intakeId,
      user.providerId,
      user.sub,
      dto,
      clientInfo,
    );
  }
}
