import { Controller, Get, Post, Delete, Body, Param, Query, ParseUUIDPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@telehealth/shared';
import { Roles, PhiAccess, CurrentUser } from '../../common/decorators';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { SubscriptionsService } from './subscriptions.service';
import { CreateSubscriptionDto } from './dto';

@ApiTags('subscriptions')
@ApiBearerAuth()
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get()
  @PhiAccess('subscription')
  @ApiOperation({ summary: 'List subscriptions' })
  async findAll(@Query('patientId') patientId?: string, @CurrentUser() user?: JwtPayload) {
    const data = await this.subscriptionsService.findAll(patientId ?? user?.patientId);
    return { success: true, data };
  }

  @Get(':id')
  @PhiAccess('subscription')
  @ApiOperation({ summary: 'Get subscription by ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.subscriptionsService.findOne(id);
    return { success: true, data };
  }

  @Post()
  @Roles(UserRole.PATIENT, UserRole.ADMIN)
  @PhiAccess('subscription')
  @ApiOperation({ summary: 'Create subscription' })
  async create(@Body() dto: CreateSubscriptionDto) {
    const data = await this.subscriptionsService.create(dto);
    return { success: true, data };
  }

  @Delete(':id')
  @Roles(UserRole.PATIENT, UserRole.ADMIN)
  @ApiOperation({ summary: 'Cancel subscription' })
  async cancel(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.subscriptionsService.cancel(id);
    return { success: true, data };
  }
}
