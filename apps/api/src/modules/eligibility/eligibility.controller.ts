import { Controller, Get, Post, Body, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@telehealth/shared';
import { Roles, PhiAccess, CurrentUser } from '../../common/decorators';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { EligibilityService } from './eligibility.service';
import { SubmitEligibilityDto } from './dto';

@ApiTags('eligibility')
@ApiBearerAuth()
@Controller('eligibility')
export class EligibilityController {
  constructor(private readonly eligibilityService: EligibilityService) {}

  @Get('questionnaire')
  @ApiOperation({ summary: 'Get active eligibility questionnaire' })
  async getQuestionnaire() {
    const data = await this.eligibilityService.getActiveQuestionnaire();
    return { success: true, data };
  }

  @Get('questionnaire/:id')
  @ApiOperation({ summary: 'Get eligibility questionnaire by ID' })
  async getQuestionnaireById(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.eligibilityService.getQuestionnaire(id);
    return { success: true, data };
  }

  @Get('patients/:patientId/result')
  @PhiAccess('eligibility')
  @ApiOperation({ summary: 'Get patient eligibility result' })
  async getResult(@Param('patientId', ParseUUIDPipe) patientId: string) {
    const data = await this.eligibilityService.getPatientResult(patientId);
    return { success: true, data };
  }

  @Post('submit')
  @Roles(UserRole.PATIENT)
  @PhiAccess('eligibility')
  @ApiOperation({ summary: 'Submit eligibility questionnaire' })
  async submit(@CurrentUser() user: JwtPayload, @Body() dto: SubmitEligibilityDto) {
    if (!user.patientId) {
      return { success: false, error: 'Patient profile required' };
    }
    const data = await this.eligibilityService.submit(user.patientId, dto);
    return { success: true, data };
  }
}
