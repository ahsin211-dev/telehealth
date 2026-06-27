import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from '../../database/entities/support.entity';
import { CreateMessageDto } from './dto';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message) private readonly messageRepo: Repository<Message>,
  ) {}

  async findInbox(userId: string): Promise<Message[]> {
    return this.messageRepo.find({
      where: { recipientId: userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findSent(userId: string): Promise<Message[]> {
    return this.messageRepo.find({
      where: { senderId: userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Message> {
    const message = await this.messageRepo.findOne({ where: { id } });
    if (!message) throw new NotFoundException('Message not found');
    return message;
  }

  async send(senderId: string, dto: CreateMessageDto, patientId?: string): Promise<Message> {
    return this.messageRepo.save(
      this.messageRepo.create({
        senderId,
        recipientId: dto.recipientId,
        patientId,
        subject: dto.subject,
        body: dto.body,
      }),
    );
  }

  async markRead(id: string, userId: string): Promise<Message> {
    const message = await this.findOne(id);
    if (message.recipientId !== userId) {
      throw new NotFoundException('Message not found');
    }
    message.isRead = true;
    message.readAt = new Date();
    return this.messageRepo.save(message);
  }
}
