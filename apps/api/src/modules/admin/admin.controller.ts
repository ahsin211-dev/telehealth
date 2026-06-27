import { Controller, Get, Patch, Param, Query, Req, ParseUUIDPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { UserRole } from '@telehealth/shared';
import { Roles, CurrentUser } from '../../common/decorators';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { AdminService } from './admin.service';

@ApiTags('admin')
@ApiBearerAuth()
@Controller('admin')
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard statistics' })
  async dashboard() {
    const data = await this.adminService.getDashboardStats();
    return { success: true, data };
  }

  @Get('patients')
  @ApiOperation({ summary: 'List all patients' })
  async listPatients(@Query('page') page?: number, @Query('limit') limit?: number) {
    const data = await this.adminService.listPatients(page, limit);
    return { success: true, data };
  }

  @Get('providers')
  @ApiOperation({ summary: 'List all providers' })
  async listProviders() {
    const data = await this.adminService.listProviders();
    return { success: true, data };
  }

  @Patch('users/:id/deactivate')
  @ApiOperation({ summary: 'Deactivate a user' })
  async deactivate(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
    @Req() req: Request,
  ) {
    await this.adminService.deactivateUser(id, user.sub, req.ip);
    return { success: true, message: 'User deactivated' };
  }

  @Patch('users/:id/activate')
  @ApiOperation({ summary: 'Activate a user' })
  async activate(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
    @Req() req: Request,
  ) {
    await this.adminService.activateUser(id, user.sub, req.ip);
    return { success: true, message: 'User activated' };
  }
}
