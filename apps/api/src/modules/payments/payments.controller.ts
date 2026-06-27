import { Controller, Get, Post, Body, Param, Query, ParseUUIDPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@telehealth/shared';
import { Roles, PhiAccess, CurrentUser } from '../../common/decorators';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { PaymentsService } from './payments.service';
import { ProcessPaymentDto, RefundPaymentDto } from './dto';

@ApiTags('payments')
@ApiBearerAuth()
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get()
  @PhiAccess('payment')
  @ApiOperation({ summary: 'List payments' })
  async findAll(@Query('patientId') patientId?: string, @CurrentUser() user?: JwtPayload) {
    const data = await this.paymentsService.findAll(patientId ?? user?.patientId);
    return { success: true, data };
  }

  @Get(':id')
  @PhiAccess('payment')
  @ApiOperation({ summary: 'Get payment by ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.paymentsService.findOne(id);
    return { success: true, data };
  }

  @Post('process')
  @Roles(UserRole.PATIENT, UserRole.ADMIN)
  @PhiAccess('payment')
  @ApiOperation({ summary: 'Process a payment' })
  async process(@Body() dto: ProcessPaymentDto) {
    const data = await this.paymentsService.process(dto);
    return { success: true, data };
  }

  @Post(':id/refund')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Refund a payment' })
  async refund(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RefundPaymentDto,
    @CurrentUser() user: JwtPayload,
  ) {
    const data = await this.paymentsService.refund(id, dto, user.sub);
    return { success: true, data };
  }
}
