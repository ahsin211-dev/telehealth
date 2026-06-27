import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@telehealth/shared';
import { Roles, PhiAccess, CurrentUser } from '../../common/decorators';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { PatientsService } from './patients.service';
import { UpdatePatientDto, UpdateOnboardingDto } from './dto';

@ApiTags('patients')
@ApiBearerAuth()
@Controller('patients')
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.SUPPORT, UserRole.PROVIDER)
  @ApiOperation({ summary: 'List patients' })
  async findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    const data = await this.patientsService.findAll(page, limit);
    return { success: true, data };
  }

  @Get('me')
  @Roles(UserRole.PATIENT)
  @PhiAccess('patient')
  @ApiOperation({ summary: 'Get current patient profile' })
  async getMe(@CurrentUser() user: JwtPayload) {
    const data = await this.patientsService.findByUserId(user.sub);
    return { success: true, data };
  }

  @Get(':id')
  @PhiAccess('patient')
  @ApiOperation({ summary: 'Get patient by ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.patientsService.findOne(id);
    return { success: true, data };
  }

  @Get(':id/onboarding')
  @PhiAccess('patient')
  @ApiOperation({ summary: 'Get patient onboarding status' })
  async getOnboarding(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.patientsService.getOnboardingStatus(id);
    return { success: true, data };
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPPORT)
  @ApiOperation({ summary: 'Update patient' })
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePatientDto) {
    const data = await this.patientsService.update(id, dto);
    return { success: true, data };
  }

  @Patch(':id/onboarding')
  @Roles(UserRole.ADMIN, UserRole.PATIENT)
  @ApiOperation({ summary: 'Update onboarding status' })
  async updateOnboarding(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOnboardingDto,
  ) {
    const data = await this.patientsService.updateOnboardingStatus(id, dto);
    return { success: true, data };
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete patient' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.patientsService.remove(id);
    return { success: true, message: 'Patient deleted' };
  }
}
