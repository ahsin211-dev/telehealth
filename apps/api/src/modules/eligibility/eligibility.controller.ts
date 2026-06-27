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
import { EligibilityService } from './eligibility.service';
import { SubmitEligibilityDto } from './dto/eligibility.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PhiAccessGuard } from '../../common/guards/phi-access.guard';
import { Roles, PhiAccess } from '../../common/decorators';
import { CurrentUser, ClientInfo } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '@telehealth/shared';

@Controller('eligibility')
@UseGuards(JwtAuthGuard, RolesGuard, PhiAccessGuard)
export class EligibilityController {
  constructor(private readonly eligibilityService: EligibilityService) {}

  @Get('questionnaire')
  @Roles(UserRole.PATIENT, UserRole.PROVIDER, UserRole.ADMIN)
  getActiveQuestionnaire() {
    return this.eligibilityService.getActiveQuestionnaire();
  }

  @Post('submit')
  @Roles(UserRole.PATIENT)
  submitEligibility(
    @CurrentUser() user: JwtPayload,
    @Body() dto: SubmitEligibilityDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    if (!user.patientId) throw new ForbiddenException('Patient account required');
    return this.eligibilityService.submitEligibility(user.patientId, user.sub, dto, clientInfo);
  }

  @Get('result/:patientId')
  @Roles(UserRole.PATIENT, UserRole.PROVIDER, UserRole.ADMIN)
  @PhiAccess('eligibility_result')
  getResult(
    @Param('patientId') patientId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.eligibilityService.getResult(patientId, user.sub);
  }
}
