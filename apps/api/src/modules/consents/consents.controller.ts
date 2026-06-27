import { Controller, Get, Post, Body, Param, ParseUUIDPipe, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { UserRole } from '@telehealth/shared';
import { Roles, PhiAccess, CurrentUser } from '../../common/decorators';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { ConsentsService } from './consents.service';
import { SignConsentDto } from './dto';

@ApiTags('consents')
@ApiBearerAuth()
@Controller('consents')
export class ConsentsController {
  constructor(private readonly consentsService: ConsentsService) {}

  @Get('forms')
  @ApiOperation({ summary: 'List active consent forms' })
  async listForms() {
    const data = await this.consentsService.listActiveForms();
    return { success: true, data };
  }

  @Get('forms/:id')
  @ApiOperation({ summary: 'Get consent form by ID' })
  async getForm(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.consentsService.getForm(id);
    return { success: true, data };
  }

  @Get('patients/:patientId')
  @PhiAccess('consent')
  @ApiOperation({ summary: 'Get patient signed consents' })
  async getPatientConsents(@Param('patientId', ParseUUIDPipe) patientId: string) {
    const data = await this.consentsService.getPatientConsents(patientId);
    return { success: true, data };
  }

  @Post('sign')
  @Roles(UserRole.PATIENT)
  @PhiAccess('consent')
  @ApiOperation({ summary: 'Sign a consent form (immutable)' })
  async sign(
    @CurrentUser() user: JwtPayload,
    @Body() dto: SignConsentDto,
    @Req() req: Request,
  ) {
    if (!user.patientId) {
      return { success: false, error: 'Patient profile required' };
    }
    const data = await this.consentsService.signConsent(user.patientId, {
      ...dto,
      ipAddress: dto.ipAddress ?? req.ip,
    });
    return { success: true, data };
  }
}
