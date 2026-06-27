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
import { LabsService } from './labs.service';
import { CreateLabOrderDto } from './dto/labs.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PhiAccessGuard } from '../../common/guards/phi-access.guard';
import { Roles, PhiAccess } from '../../common/decorators';
import { CurrentUser, ClientInfo } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '@telehealth/shared';

@Controller('labs')
@UseGuards(JwtAuthGuard, RolesGuard, PhiAccessGuard)
export class LabsController {
  constructor(private readonly labsService: LabsService) {}

  @Post('orders')
  @Roles(UserRole.PATIENT, UserRole.PROVIDER)
  createLabOrder(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateLabOrderDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    if (!user.patientId) throw new ForbiddenException('Patient account required');
    return this.labsService.createLabOrder(user.patientId, user.sub, dto, clientInfo);
  }

  @Get('results/:patientId')
  @Roles(UserRole.PATIENT, UserRole.PROVIDER, UserRole.ADMIN)
  @PhiAccess('lab_results')
  getLabResults(
    @Param('patientId') patientId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.labsService.getLabResults(patientId, user.sub);
  }
}
