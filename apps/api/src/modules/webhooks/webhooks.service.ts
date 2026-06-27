import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditAction } from '@telehealth/shared';
import { WebhookEvent } from '../../entities/integration.entity';
import { Consultation } from '../../entities/consultation.entity';
import { PharmacyOrder } from '../../entities/pharmacy-order.entity';
import { Payment } from '../../entities/payment.entity';
import { AuditService } from '../../common/services/audit.service';
import { ProviderNetworkFactory } from '../../integrations/provider-network/provider-network.adapters';
import { PharmacyFactory } from '../../integrations/pharmacy/pharmacy.adapters';
import { PaymentFactory } from '../../integrations/payment/payment.adapters';

@Injectable()
export class WebhooksService {
  constructor(
    @InjectRepository(WebhookEvent) private webhookEventRepo: Repository<WebhookEvent>,
    @InjectRepository(Consultation) private consultationRepo: Repository<Consultation>,
    @InjectRepository(PharmacyOrder) private orderRepo: Repository<PharmacyOrder>,
    @InjectRepository(Payment) private paymentRepo: Repository<Payment>,
    private providerNetworkFactory: ProviderNetworkFactory,
    private pharmacyFactory: PharmacyFactory,
    private paymentFactory: PaymentFactory,
    private auditService: AuditService,
  ) {}

  async handleProviderWebhook(
    payload: Record<string, unknown>,
    idempotencyKey?: string,
    signature?: string,
  ) {
    return this.processWebhook('provider', async () => {
      const network = String(payload.network ?? 'internal');
      const adapter = this.providerNetworkFactory.getAdapter(network);
      const result = await adapter.handleProviderWebhook(payload, signature);

      if (result.data.consultationId) {
        const consultation = await this.consultationRepo.findOne({
          where: { externalConsultationId: String(result.data.consultationId) },
        });
        if (consultation && result.data.status) {
          const history = consultation.statusHistory ?? [];
          history.push({
            status: String(result.data.status),
            timestamp: new Date().toISOString(),
            note: 'Updated via provider webhook',
          });
          consultation.statusHistory = history;
          await this.consultationRepo.save(consultation);
        }
      }

      return result;
    }, payload, idempotencyKey);
  }

  async handlePharmacyWebhook(
    payload: Record<string, unknown>,
    idempotencyKey?: string,
    signature?: string,
  ) {
    return this.processWebhook('pharmacy', async () => {
      const network = String(payload.pharmacy ?? payload.network ?? 'internal');
      const adapter = this.pharmacyFactory.getAdapter(network);
      const result = await adapter.handlePharmacyWebhook(payload, signature);

      if (result.data.externalOrderId) {
        const order = await this.orderRepo.findOne({
          where: { externalOrderId: String(result.data.externalOrderId) },
        });
        if (order && result.data.status) {
          order.status = result.data.status as typeof order.status;
          if (result.data.trackingNumber) {
            order.trackingNumber = String(result.data.trackingNumber);
          }
          await this.orderRepo.save(order);
        }
      }

      return result;
    }, payload, idempotencyKey);
  }

  async handlePaymentWebhook(
    payload: Record<string, unknown>,
    rawBody: string | Buffer,
    idempotencyKey?: string,
    signature?: string,
  ) {
    return this.processWebhook('payment', async () => {
      const provider = String(payload.provider ?? 'stripe');
      const adapter = this.paymentFactory.getAdapter(provider);

      if (signature && !adapter.verifyWebhookSignature(rawBody, signature)) {
        throw new BadRequestException('Invalid webhook signature');
      }

      const result = await adapter.handleWebhook(payload, signature ?? '');

      if (result.data.paymentId) {
        const payment = await this.paymentRepo.findOne({
          where: { externalPaymentId: String(result.data.paymentId) },
        });
        if (payment && result.data.status) {
          payment.status = result.data.status as typeof payment.status;
          await this.paymentRepo.save(payment);
        }
      }

      return result;
    }, payload, idempotencyKey);
  }

  private async processWebhook(
    source: string,
    handler: () => Promise<{ eventType: string; data: Record<string, unknown> }>,
    payload: Record<string, unknown>,
    idempotencyKey?: string,
  ) {
    const key = idempotencyKey ?? this.deriveIdempotencyKey(source, payload);

    const existing = await this.webhookEventRepo.findOne({
      where: { idempotencyKey: key },
    });
    if (existing?.status === 'processed') {
      return { event: existing, idempotent: true };
    }

    const event = existing ?? this.webhookEventRepo.create({
      idempotencyKey: key,
      source,
      eventType: 'pending',
      payload,
      status: 'pending',
    });

    try {
      const result = await handler();
      event.eventType = result.eventType;
      event.status = 'processed';
      event.processedAt = new Date();
      await this.webhookEventRepo.save(event);

      await this.auditService.log({
        action: AuditAction.WEBHOOK,
        resource: 'webhook_event',
        resourceId: event.id,
        metadata: { source, eventType: result.eventType },
      });

      return { event, result, idempotent: false };
    } catch (error) {
      event.status = 'failed';
      event.error = error instanceof Error ? error.message : 'Unknown error';
      event.retryCount += 1;
      await this.webhookEventRepo.save(event);
      throw error;
    }
  }

  private deriveIdempotencyKey(source: string, payload: Record<string, unknown>): string {
    const eventId = payload.id ?? payload.eventId ?? payload.event_id ?? Date.now();
    return `${source}:${String(eventId)}`;
  }
}
