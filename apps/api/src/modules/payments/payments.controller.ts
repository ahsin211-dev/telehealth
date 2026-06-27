import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { UserRole } from '@telehealth/shared';
import { PaymentsService } from './payments.service';
import {
  CreateSubscriptionDto,
  ProcessPaymentDto,
  RequestRefundDto,
} from './dto/payments.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators';
import { CurrentUser, ClientInfo } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '@telehealth/shared';

@Controller('payments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('subscriptions')
  @Roles(UserRole.PATIENT)
  createSubscription(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateSubscriptionDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    if (!user.patientId) throw new ForbiddenException('Patient account required');
    return this.paymentsService.createSubscription(user.patientId, user.sub, dto, clientInfo);
  }

  @Post('process')
  @Roles(UserRole.PATIENT)
  processPayment(
    @CurrentUser() user: JwtPayload,
    @Body() dto: ProcessPaymentDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    if (!user.patientId) throw new ForbiddenException('Patient account required');
    return this.paymentsService.processPayment(user.patientId, user.sub, dto, clientInfo);
  }

  @Get('invoices')
  @Roles(UserRole.PATIENT)
  getInvoices(@CurrentUser() user: JwtPayload) {
    if (!user.patientId) throw new ForbiddenException('Patient account required');
    return this.paymentsService.getInvoices(user.patientId, user.sub);
  }

  @Post('refunds')
  @Roles(UserRole.PATIENT, UserRole.ADMIN)
  requestRefund(
    @CurrentUser() user: JwtPayload,
    @Body() dto: RequestRefundDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    return this.paymentsService.requestRefund(user.sub, dto, clientInfo);
  }
}
