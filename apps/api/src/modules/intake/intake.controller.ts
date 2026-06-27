import { Controller, Get, Post, Body, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@telehealth/shared';
import { Roles, PhiAccess, CurrentUser } from '../../common/decorators';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { IntakeService } from './intake.service';
import { SubmitIntakeDto } from './dto';

@ApiTags('intake')
@ApiBearerAuth()
@Controller('intake')
export class IntakeController {
  constructor(private readonly intakeService: IntakeService) {}

  @Get('forms')
  @ApiOperation({ summary: 'List active intake forms' })
  async getForms() {
    const data = await this.intakeService.getActiveForms();
    return { success: true, data };
  }

  @Get('forms/:id')
  @ApiOperation({ summary: 'Get intake form by ID' })
  async getForm(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.intakeService.getForm(id);
    return { success: true, data };
  }

  @Get('patients/:patientId/answers/:formId')
  @PhiAccess('intake')
  @ApiOperation({ summary: 'Get patient intake answers' })
  async getAnswers(
    @Param('patientId', ParseUUIDPipe) patientId: string,
    @Param('formId', ParseUUIDPipe) formId: string,
  ) {
    const data = await this.intakeService.getPatientAnswers(patientId, formId);
    return { success: true, data };
  }

  @Post('submit')
  @Roles(UserRole.PATIENT)
  @PhiAccess('intake')
  @ApiOperation({ summary: 'Submit intake answers' })
  async submit(@CurrentUser() user: JwtPayload, @Body() dto: SubmitIntakeDto) {
    if (!user.patientId) {
      return { success: false, error: 'Patient profile required' };
    }
    const data = await this.intakeService.submitAnswers(user.patientId, dto);
    return { success: true, data };
  }
}
