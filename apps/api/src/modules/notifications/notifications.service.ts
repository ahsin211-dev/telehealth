import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationChannel } from '@telehealth/shared';
import { Notification } from '../../database/entities/support.entity';

export interface CreateNotificationInput {
  userId: string;
  channel: NotificationChannel;
  title: string;
  body: string;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification) private readonly notificationRepo: Repository<Notification>,
  ) {}

  async findByUser(userId: string): Promise<Notification[]> {
    return this.notificationRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Notification> {
    const notification = await this.notificationRepo.findOne({ where: { id } });
    if (!notification) throw new NotFoundException('Notification not found');
    return notification;
  }

  async create(input: CreateNotificationInput): Promise<Notification> {
    return this.notificationRepo.save(
      this.notificationRepo.create({
        ...input,
        channel: input.channel,
        sentAt: new Date(),
      }),
    );
  }

  async markRead(id: string, userId: string): Promise<Notification> {
    const notification = await this.findOne(id);
    if (notification.userId !== userId) {
      throw new NotFoundException('Notification not found');
    }
    notification.isRead = true;
    return this.notificationRepo.save(notification);
  }
}
