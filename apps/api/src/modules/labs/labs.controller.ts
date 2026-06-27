import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PhiAccess, CurrentUser } from '../../common/decorators';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { LabsService } from './labs.service';

@ApiTags('labs')
@ApiBearerAuth()
@Controller('labs')
export class LabsController {
  constructor(private readonly labsService: LabsService) {}

  @Get('orders')
  @PhiAccess('lab')
  @ApiOperation({ summary: 'List lab orders (placeholder)' })
  async findOrders(@Query('patientId') patientId?: string, @CurrentUser() user?: JwtPayload) {
    const data = await this.labsService.findOrders(patientId ?? user?.patientId);
    return { success: true, data };
  }

  @Get('results')
  @PhiAccess('lab')
  @ApiOperation({ summary: 'List lab results (placeholder)' })
  async findResults(@Query('patientId') patientId?: string, @CurrentUser() user?: JwtPayload) {
    const data = await this.labsService.findResults(patientId ?? user?.patientId);
    return { success: true, data };
  }
}
