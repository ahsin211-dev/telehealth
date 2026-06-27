import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditAction } from '@telehealth/shared';
import { Message } from '../../entities/messaging.entity';
import { EncryptionService } from '../../common/services/encryption.service';
import { AuditService } from '../../common/services/audit.service';
import { SendMessageDto } from './dto/messages.dto';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message) private messageRepo: Repository<Message>,
    private encryptionService: EncryptionService,
    private auditService: AuditService,
  ) {}

  async send(
    senderId: string,
    dto: SendMessageDto,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const message = this.messageRepo.create({
      senderId,
      recipientId: dto.recipientId,
      consultationId: dto.consultationId ?? null,
      subject: dto.subject,
      bodyEncrypted: this.encryptionService.encrypt(dto.body),
      isRead: false,
    });
    await this.messageRepo.save(message);

    await this.auditService.log({
      userId: senderId,
      action: AuditAction.CREATE,
      resource: 'message',
      resourceId: message.id,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
      phiAccessed: true,
    });

    return {
      id: message.id,
      subject: message.subject,
      recipientId: message.recipientId,
      createdAt: message.createdAt,
    };
  }

  async getInbox(userId: string) {
    const messages = await this.messageRepo.find({
      where: { recipientId: userId },
      order: { createdAt: 'DESC' },
    });

    await this.auditService.log({
      userId,
      action: AuditAction.READ,
      resource: 'message_inbox',
      phiAccessed: true,
    });

    return messages.map((m) => ({
      id: m.id,
      senderId: m.senderId,
      subject: m.subject,
      isRead: m.isRead,
      createdAt: m.createdAt,
    }));
  }

  async getThread(userId: string, otherUserId: string) {
    const messages = await this.messageRepo.find({
      where: [
        { senderId: userId, recipientId: otherUserId },
        { senderId: otherUserId, recipientId: userId },
      ],
      order: { createdAt: 'ASC' },
    });

    await this.auditService.log({
      userId,
      action: AuditAction.READ,
      resource: 'message_thread',
      resourceId: otherUserId,
      phiAccessed: true,
    });

    return messages.map((m) => ({
      id: m.id,
      senderId: m.senderId,
      recipientId: m.recipientId,
      subject: m.subject,
      body: this.encryptionService.decrypt(m.bodyEncrypted),
      isRead: m.isRead,
      createdAt: m.createdAt,
    }));
  }

  async markRead(messageId: string, userId: string) {
    const message = await this.messageRepo.findOne({
      where: { id: messageId, recipientId: userId },
    });
    if (!message) throw new NotFoundException('Message not found');

    message.isRead = true;
    message.readAt = new Date();
    await this.messageRepo.save(message);

    return { id: message.id, isRead: message.isRead };
  }
}
