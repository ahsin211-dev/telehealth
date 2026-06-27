import { Controller, Get, Post, Patch, Body, Param, Query, ParseUUIDPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@telehealth/shared';
import { Roles, PhiAccess, CurrentUser } from '../../common/decorators';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { PrescriptionsService } from './prescriptions.service';
import { CreatePrescriptionDto, ApprovePrescriptionDto, SubmitPrescriptionDto } from './dto';

@ApiTags('prescriptions')
@ApiBearerAuth()
@Controller('prescriptions')
export class PrescriptionsController {
  constructor(private readonly prescriptionsService: PrescriptionsService) {}

  @Get()
  @PhiAccess('prescription')
  @ApiOperation({ summary: 'List prescriptions' })
  async findAll(
    @Query('patientId') patientId?: string,
    @Query('providerId') providerId?: string,
    @CurrentUser() user?: JwtPayload,
  ) {
    const data = await this.prescriptionsService.findAll(
      patientId ?? user?.patientId,
      providerId ?? user?.providerId,
    );
    return { success: true, data };
  }

  @Get(':id')
  @PhiAccess('prescription')
  @ApiOperation({ summary: 'Get prescription by ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.prescriptionsService.findOne(id);
    return { success: true, data };
  }

  @Post()
  @Roles(UserRole.PROVIDER)
  @PhiAccess('prescription')
  @ApiOperation({ summary: 'Create prescription' })
  async create(@CurrentUser() user: JwtPayload, @Body() dto: CreatePrescriptionDto) {
    if (!user.providerId) {
      return { success: false, error: 'Provider profile required' };
    }
    const data = await this.prescriptionsService.create(user.providerId, dto);
    return { success: true, data };
  }

  @Patch(':id/approve')
  @Roles(UserRole.PROVIDER, UserRole.ADMIN)
  @PhiAccess('prescription')
  @ApiOperation({ summary: 'Approve or reject prescription' })
  async approve(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ApprovePrescriptionDto) {
    const data = await this.prescriptionsService.approve(id, dto);
    return { success: true, data };
  }

  @Post(':id/submit')
  @Roles(UserRole.PROVIDER, UserRole.ADMIN)
  @PhiAccess('prescription')
  @ApiOperation({ summary: 'Submit prescription to pharmacy' })
  async submit(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SubmitPrescriptionDto) {
    const data = await this.prescriptionsService.submitToPharmacy(id, dto);
    return { success: true, data };
  }
}
