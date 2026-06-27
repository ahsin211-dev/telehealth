import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { UserRole } from '@telehealth/shared';
import { MessagesService } from './messages.service';
import { SendMessageDto } from './dto/messages.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators';
import { CurrentUser, ClientInfo } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '@telehealth/shared';

@Controller('messages')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  @Roles(UserRole.PATIENT, UserRole.PROVIDER, UserRole.ADMIN, UserRole.SUPPORT)
  send(
    @CurrentUser() user: JwtPayload,
    @Body() dto: SendMessageDto,
    @ClientInfo() clientInfo: { ipAddress: string | null; userAgent: string | null },
  ) {
    return this.messagesService.send(user.sub, dto, clientInfo);
  }

  @Get('inbox')
  @Roles(UserRole.PATIENT, UserRole.PROVIDER, UserRole.ADMIN, UserRole.SUPPORT)
  getInbox(@CurrentUser() user: JwtPayload) {
    return this.messagesService.getInbox(user.sub);
  }

  @Get('thread/:userId')
  @Roles(UserRole.PATIENT, UserRole.PROVIDER, UserRole.ADMIN, UserRole.SUPPORT)
  getThread(
    @CurrentUser() user: JwtPayload,
    @Param('userId') otherUserId: string,
  ) {
    return this.messagesService.getThread(user.sub, otherUserId);
  }

  @Patch(':id/read')
  @Roles(UserRole.PATIENT, UserRole.PROVIDER, UserRole.ADMIN, UserRole.SUPPORT)
  markRead(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.messagesService.markRead(id, user.sub);
  }
}
