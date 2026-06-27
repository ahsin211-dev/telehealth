import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WebhookEvent } from '../../database/entities/audit.entity';

export interface WebhookInput {
  source: string;
  eventType: string;
  externalId?: string;
  idempotencyKey?: string;
  payload: Record<string, unknown>;
}

@Injectable()
export class WebhooksService {
  constructor(
    @InjectRepository(WebhookEvent) private readonly webhookRepo: Repository<WebhookEvent>,
  ) {}

  async handle(input: WebhookInput): Promise<WebhookEvent> {
    if (input.idempotencyKey) {
      const existing = await this.webhookRepo.findOne({
        where: { idempotencyKey: input.idempotencyKey },
      });
      if (existing) return existing;
    }

    if (input.source && input.externalId) {
      const existing = await this.webhookRepo.findOne({
        where: { source: input.source, externalId: input.externalId },
      });
      if (existing) return existing;
    }

    const event = await this.webhookRepo.save(
      this.webhookRepo.create({
        source: input.source,
        eventType: input.eventType,
        externalId: input.externalId,
        idempotencyKey: input.idempotencyKey,
        payload: input.payload,
        status: 'received',
      }),
    );

    try {
      // Process webhook based on source - placeholder for routing logic
      event.status = 'processed';
      event.processedAt = new Date();
      return this.webhookRepo.save(event);
    } catch (error) {
      event.status = 'failed';
      event.errorMessage = error instanceof Error ? error.message : 'Processing failed';
      await this.webhookRepo.save(event);
      throw error;
    }
  }

  async findAll(source?: string): Promise<WebhookEvent[]> {
    const where = source ? { source } : {};
    return this.webhookRepo.find({ where, order: { createdAt: 'DESC' }, take: 100 });
  }
}
