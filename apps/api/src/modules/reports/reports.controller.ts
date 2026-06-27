import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@telehealth/shared';
import { Roles } from '../../common/decorators';
import { ReportsService } from './reports.service';

@ApiTags('reports')
@ApiBearerAuth()
@Controller('reports')
@Roles(UserRole.ADMIN)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('patients')
  @ApiOperation({ summary: 'Patient status report' })
  async patients() {
    const data = await this.reportsService.getPatientReport();
    return { success: true, data };
  }

  @Get('revenue')
  @ApiOperation({ summary: 'Revenue report' })
  async revenue(@Query('startDate') startDate?: string, @Query('endDate') endDate?: string) {
    const data = await this.reportsService.getRevenueReport(startDate, endDate);
    return { success: true, data };
  }

  @Get('orders')
  @ApiOperation({ summary: 'Order status report' })
  async orders() {
    const data = await this.reportsService.getOrderReport();
    return { success: true, data };
  }

  @Get('consultations')
  @ApiOperation({ summary: 'Consultation status report' })
  async consultations() {
    const data = await this.reportsService.getConsultationReport();
    return { success: true, data };
  }
}
