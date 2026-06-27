import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditAction } from '@telehealth/shared';
import { Notification } from '../../entities/messaging.entity';
import { AuditService } from '../../common/services/audit.service';
import { SendNotificationDto } from './dto/notifications.dto';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification) private notificationRepo: Repository<Notification>,
    private auditService: AuditService,
  ) {}

  async send(
    dto: SendNotificationDto,
    senderUserId: string,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const notification = this.notificationRepo.create({
      userId: dto.userId,
      channel: dto.channel,
      title: dto.title,
      body: dto.body,
      metadata: dto.metadata ?? null,
      sentAt: new Date(),
      isRead: false,
    });
    await this.notificationRepo.save(notification);

    await this.auditService.log({
      userId: senderUserId,
      action: AuditAction.CREATE,
      resource: 'notification',
      resourceId: notification.id,
      metadata: { channel: dto.channel, targetUserId: dto.userId },
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    });

    return {
      id: notification.id,
      userId: notification.userId,
      channel: notification.channel,
      title: notification.title,
      sentAt: notification.sentAt,
    };
  }

  async getUserNotifications(userId: string, unreadOnly = false) {
    const where: { userId: string; isRead?: boolean } = { userId };
    if (unreadOnly) where.isRead = false;

    const notifications = await this.notificationRepo.find({
      where,
      order: { createdAt: 'DESC' },
      take: 100,
    });

    return notifications;
  }

  async markRead(notificationId: string, userId: string) {
    const notification = await this.notificationRepo.findOne({
      where: { id: notificationId, userId },
    });
    if (!notification) throw new NotFoundException('Notification not found');

    notification.isRead = true;
    await this.notificationRepo.save(notification);

    return { id: notification.id, isRead: notification.isRead };
  }
}
