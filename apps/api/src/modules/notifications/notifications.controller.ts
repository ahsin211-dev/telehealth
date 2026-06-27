import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UserRole } from '@telehealth/shared';
import { NotificationsService } from './notifications.service';
import { SendNotificationDto } from './dto/notifications.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators';
import { CurrentUser, ClientInfo } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '@telehealth/shared';

@Controller('notifications')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.SUPPORT)
  send(
    @CurrentUser() user: JwtPayload,
    @Body() dto: SendNotificationDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    return this.notificationsService.send(dto, user.sub, clientInfo);
  }

  @Get()
  @Roles(UserRole.PATIENT, UserRole.PROVIDER, UserRole.ADMIN, UserRole.SUPPORT)
  getUserNotifications(
    @CurrentUser() user: JwtPayload,
    @Query('unreadOnly') unreadOnly?: string,
  ) {
    return this.notificationsService.getUserNotifications(
      user.sub,
      unreadOnly === 'true',
    );
  }

  @Patch(':id/read')
  @Roles(UserRole.PATIENT, UserRole.PROVIDER, UserRole.ADMIN, UserRole.SUPPORT)
  markRead(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.notificationsService.markRead(id, user.sub);
  }
}
