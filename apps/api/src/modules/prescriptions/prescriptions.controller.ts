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
import { PrescriptionsService } from './prescriptions.service';
import { CreatePrescriptionDto, SubmitToPharmacyDto } from './dto/prescriptions.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PhiAccessGuard } from '../../common/guards/phi-access.guard';
import { Roles, PhiAccess } from '../../common/decorators';
import { CurrentUser, ClientInfo } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '@telehealth/shared';

@Controller('prescriptions')
@UseGuards(JwtAuthGuard, RolesGuard, PhiAccessGuard)
export class PrescriptionsController {
  constructor(private readonly prescriptionsService: PrescriptionsService) {}

  @Post()
  @Roles(UserRole.PATIENT, UserRole.PROVIDER)
  createPrescription(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreatePrescriptionDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    if (!user.patientId) throw new ForbiddenException('Patient account required');
    return this.prescriptionsService.createPrescription(user.patientId, user.sub, dto, clientInfo);
  }

  @Post(':id/submit')
  @Roles(UserRole.PATIENT, UserRole.PROVIDER, UserRole.ADMIN)
  submitToPharmacy(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @Body() dto: SubmitToPharmacyDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    return this.prescriptionsService.submitToPharmacy(id, user.sub, dto, clientInfo);
  }

  @Get('patient/:patientId')
  @Roles(UserRole.PATIENT, UserRole.PROVIDER, UserRole.ADMIN)
  @PhiAccess('prescription')
  getPatientPrescriptions(
    @Param('patientId') patientId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.prescriptionsService.getPatientPrescriptions(patientId, user.sub);
  }

  @Get('orders/:orderId/status')
  @Roles(UserRole.PATIENT, UserRole.PROVIDER, UserRole.ADMIN)
  getOrderStatus(
    @Param('orderId') orderId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.prescriptionsService.getOrderStatus(orderId, user.sub);
  }
}
