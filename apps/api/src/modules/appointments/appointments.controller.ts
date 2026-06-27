import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PhiAccess, CurrentUser } from '../../common/decorators';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto, UpdateAppointmentDto } from './dto';

@ApiTags('appointments')
@ApiBearerAuth()
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Get()
  @PhiAccess('appointment')
  @ApiOperation({ summary: 'List appointments' })
  async findAll(
    @Query('patientId') patientId?: string,
    @Query('providerId') providerId?: string,
    @CurrentUser() user?: JwtPayload,
  ) {
    const resolvedPatientId = patientId ?? user?.patientId;
    const resolvedProviderId = providerId ?? user?.providerId;
    const data = await this.appointmentsService.findAll(resolvedPatientId, resolvedProviderId);
    return { success: true, data };
  }

  @Get(':id')
  @PhiAccess('appointment')
  @ApiOperation({ summary: 'Get appointment by ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.appointmentsService.findOne(id);
    return { success: true, data };
  }

  @Post()
  @PhiAccess('appointment')
  @ApiOperation({ summary: 'Create appointment' })
  async create(@CurrentUser() user: JwtPayload, @Body() dto: CreateAppointmentDto) {
    if (!user.patientId) {
      return { success: false, error: 'Patient profile required' };
    }
    const data = await this.appointmentsService.create(user.patientId, dto);
    return { success: true, data };
  }

  @Patch(':id')
  @PhiAccess('appointment')
  @ApiOperation({ summary: 'Update appointment' })
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateAppointmentDto) {
    const data = await this.appointmentsService.update(id, dto);
    return { success: true, data };
  }

  @Delete(':id')
  @PhiAccess('appointment')
  @ApiOperation({ summary: 'Cancel appointment' })
  async cancel(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.appointmentsService.cancel(id);
    return { success: true, data };
  }
}
