import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { UserRole } from '@telehealth/shared';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/appointments.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PhiAccessGuard } from '../../common/guards/phi-access.guard';
import { Roles } from '../../common/decorators';
import { CurrentUser, ClientInfo } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '@telehealth/shared';

@Controller('appointments')
@UseGuards(JwtAuthGuard, RolesGuard, PhiAccessGuard)
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  @Roles(UserRole.PATIENT)
  create(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateAppointmentDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    if (!user.patientId) throw new ForbiddenException('Patient account required');
    return this.appointmentsService.create(user.patientId, user.sub, dto, clientInfo);
  }

  @Get()
  @Roles(UserRole.PATIENT)
  list(
    @CurrentUser() user: JwtPayload,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    if (!user.patientId) throw new ForbiddenException('Patient account required');
    return this.appointmentsService.list(user.patientId, user.sub, { from, to });
  }

  @Delete(':id')
  @Roles(UserRole.PATIENT)
  cancel(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    if (!user.patientId) throw new ForbiddenException('Patient account required');
    return this.appointmentsService.cancel(id, user.patientId, user.sub, clientInfo);
  }

  @Get('provider/:providerId/schedule')
  @Roles(UserRole.PROVIDER, UserRole.ADMIN)
  getProviderSchedule(
    @Param('providerId') providerId: string,
    @CurrentUser() user: JwtPayload,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.appointmentsService.getProviderSchedule(providerId, user.sub, { from, to });
  }
}
