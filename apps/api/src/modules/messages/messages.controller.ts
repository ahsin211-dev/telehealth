import { Controller, Get, Post, Patch, Body, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PhiAccess, CurrentUser } from '../../common/decorators';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto';

@ApiTags('messages')
@ApiBearerAuth()
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get('inbox')
  @PhiAccess('message')
  @ApiOperation({ summary: 'Get inbox messages' })
  async inbox(@CurrentUser() user: JwtPayload) {
    const data = await this.messagesService.findInbox(user.sub);
    return { success: true, data };
  }

  @Get('sent')
  @PhiAccess('message')
  @ApiOperation({ summary: 'Get sent messages' })
  async sent(@CurrentUser() user: JwtPayload) {
    const data = await this.messagesService.findSent(user.sub);
    return { success: true, data };
  }

  @Get(':id')
  @PhiAccess('message')
  @ApiOperation({ summary: 'Get message by ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.messagesService.findOne(id);
    return { success: true, data };
  }

  @Post()
  @PhiAccess('message')
  @ApiOperation({ summary: 'Send a message' })
  async send(@CurrentUser() user: JwtPayload, @Body() dto: CreateMessageDto) {
    const data = await this.messagesService.send(user.sub, dto, user.patientId);
    return { success: true, data };
  }

  @Patch(':id/read')
  @PhiAccess('message')
  @ApiOperation({ summary: 'Mark message as read' })
  async markRead(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: JwtPayload) {
    const data = await this.messagesService.markRead(id, user.sub);
    return { success: true, data };
  }
}
