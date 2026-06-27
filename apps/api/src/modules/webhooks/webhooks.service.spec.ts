import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { WebhooksService } from './webhooks.service';
import { WebhookEvent } from '../../entities/integration.entity';
import { Consultation } from '../../entities/consultation.entity';
import { PharmacyOrder } from '../../entities/pharmacy-order.entity';
import { Payment } from '../../entities/payment.entity';
import { AuditService } from '../../common/services/audit.service';
import { ProviderNetworkFactory } from '../../integrations/provider-network/provider-network.adapters';
import { PharmacyFactory } from '../../integrations/pharmacy/pharmacy.adapters';
import { PaymentFactory } from '../../integrations/payment/payment.adapters';

describe('WebhooksService', () => {
  let service: WebhooksService;
  let webhookRepo: { findOne: jest.Mock; create: jest.Mock; save: jest.Mock };

  beforeEach(async () => {
    webhookRepo = { findOne: jest.fn(), create: jest.fn(), save: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WebhooksService,
        { provide: getRepositoryToken(WebhookEvent), useValue: webhookRepo },
        { provide: getRepositoryToken(Consultation), useValue: { findOne: jest.fn(), save: jest.fn() } },
        { provide: getRepositoryToken(PharmacyOrder), useValue: { findOne: jest.fn(), save: jest.fn() } },
        { provide: getRepositoryToken(Payment), useValue: { findOne: jest.fn(), save: jest.fn() } },
        { provide: AuditService, useValue: { log: jest.fn() } },
        {
          provide: ProviderNetworkFactory,
          useValue: {
            getAdapter: jest.fn().mockReturnValue({
              handleProviderWebhook: jest.fn().mockResolvedValue({ eventType: 'consultation.updated', data: {} }),
            }),
          },
        },
        {
          provide: PharmacyFactory,
          useValue: {
            getAdapter: jest.fn().mockReturnValue({
              handlePharmacyWebhook: jest.fn().mockResolvedValue({ eventType: 'order.shipped', data: {} }),
            }),
          },
        },
        {
          provide: PaymentFactory,
          useValue: {
            getAdapter: jest.fn().mockReturnValue({
              handleWebhook: jest.fn().mockResolvedValue({ eventType: 'payment.succeeded', data: {} }),
              verifyWebhookSignature: jest.fn().mockReturnValue(true),
            }),
          },
        },
      ],
    }).compile();

    service = module.get<WebhooksService>(WebhooksService);
  });

  it('should reject duplicate webhook events (idempotency)', async () => {
    webhookRepo.findOne.mockResolvedValue({ id: 'existing-event', status: 'processed' });

    const result = await service.handlePaymentWebhook(
      { type: 'payment.succeeded', id: 'evt_123' },
      Buffer.from('{}'),
      'idempotency-key-1',
      'sig_123',
    );

    expect(result.idempotent).toBe(true);
  });

  it('should process new webhook events', async () => {
    webhookRepo.findOne.mockResolvedValue(null);
    webhookRepo.create.mockReturnValue({ id: 'new-event' });
    webhookRepo.save.mockResolvedValue({ id: 'new-event', status: 'processed' });

    const result = await service.handlePaymentWebhook(
      { type: 'payment.succeeded', id: 'evt_456' },
      Buffer.from('{}'),
      'idempotency-key-2',
      'sig_456',
    );

    expect(result.idempotent).toBe(false);
    expect(webhookRepo.save).toHaveBeenCalled();
  });
});
