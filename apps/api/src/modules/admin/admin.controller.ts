import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UserRole } from '@telehealth/shared';
import { AdminService } from './admin.service';
import { AdminPaginationDto } from './dto/admin.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '@telehealth/shared';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('patients')
  getPatients(@Query() dto: AdminPaginationDto, @CurrentUser() user: JwtPayload) {
    return this.adminService.getPatients(dto, user.sub);
  }

  @Get('providers')
  getProviders(@Query() dto: AdminPaginationDto, @CurrentUser() user: JwtPayload) {
    return this.adminService.getProviders(dto, user.sub);
  }

  @Get('orders')
  getOrders(@Query() dto: AdminPaginationDto, @CurrentUser() user: JwtPayload) {
    return this.adminService.getOrders(dto, user.sub);
  }

  @Get('audit-logs')
  getAuditLogs(@Query() dto: AdminPaginationDto, @CurrentUser() user: JwtPayload) {
    return this.adminService.getAuditLogs(dto, user.sub);
  }

  @Get('webhook-events')
  getWebhookEvents(@Query() dto: AdminPaginationDto, @CurrentUser() user: JwtPayload) {
    return this.adminService.getWebhookEvents(dto, user.sub);
  }

  @Get('reports')
  getReports(@CurrentUser() user: JwtPayload) {
    return this.adminService.getReports(user.sub);
  }
}
