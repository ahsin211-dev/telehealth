import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UserRole } from '@telehealth/shared';
import { ReportsService } from './reports.service';
import { ReportDateRangeDto } from './dto/reports.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '@telehealth/shared';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPPORT)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('dashboard')
  getDashboardStats(
    @CurrentUser() user: JwtPayload,
    @Query() dto: ReportDateRangeDto,
  ) {
    return this.reportsService.getDashboardStats(user.sub, dto);
  }

  @Get('compliance')
  getComplianceReport(
    @CurrentUser() user: JwtPayload,
    @Query() dto: ReportDateRangeDto,
  ) {
    return this.reportsService.getComplianceReport(user.sub, dto);
  }
}
