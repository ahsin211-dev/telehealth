import { Controller, Get, Patch, Body, Param, Query, ParseUUIDPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@telehealth/shared';
import { Roles, PhiAccess, CurrentUser } from '../../common/decorators';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { OrdersService } from './orders.service';
import { UpdateOrderStatusDto } from './dto';

@ApiTags('orders')
@ApiBearerAuth()
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  @PhiAccess('order')
  @ApiOperation({ summary: 'List pharmacy orders' })
  async findAll(@Query('patientId') patientId?: string, @CurrentUser() user?: JwtPayload) {
    const data = await this.ordersService.findAll(patientId ?? user?.patientId);
    return { success: true, data };
  }

  @Get(':id')
  @PhiAccess('order')
  @ApiOperation({ summary: 'Get order by ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.ordersService.findOne(id);
    return { success: true, data };
  }

  @Get(':id/history')
  @PhiAccess('order')
  @ApiOperation({ summary: 'Get order status history' })
  async getHistory(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.ordersService.getStatusHistory(id);
    return { success: true, data };
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN, UserRole.SUPPORT)
  @ApiOperation({ summary: 'Update order status' })
  async updateStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateOrderStatusDto) {
    const data = await this.ordersService.updateStatus(id, dto);
    return { success: true, data };
  }
}
