import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { WebhooksService } from './webhooks.service';
import { WebhookEvent } from '../../database/entities/audit.entity';

describe('WebhooksService', () => {
  let service: WebhooksService;
  let webhookRepo: {
    findOne: jest.Mock;
    save: jest.Mock;
    create: jest.Mock;
  };

  beforeEach(async () => {
    webhookRepo = {
      findOne: jest.fn(),
      save: jest.fn((e) => Promise.resolve({ ...e, id: 'webhook-1' })),
      create: jest.fn((e) => e),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WebhooksService,
        { provide: getRepositoryToken(WebhookEvent), useValue: webhookRepo },
      ],
    }).compile();

    service = module.get(WebhooksService);
  });

  it('should process new webhook events', async () => {
    webhookRepo.findOne.mockResolvedValue(null);

    const result = await service.handle({
      source: 'stripe',
      eventType: 'payment.succeeded',
      externalId: 'evt_123',
      idempotencyKey: 'key_123',
      payload: { amount: 9900 },
    });

    expect(result.status).toBe('processed');
    expect(webhookRepo.save).toHaveBeenCalled();
  });

  it('should return existing event for duplicate idempotency key', async () => {
    const existing = {
      id: 'existing-1',
      idempotencyKey: 'key_123',
      status: 'processed',
    };
    webhookRepo.findOne.mockResolvedValue(existing);

    const result = await service.handle({
      source: 'stripe',
      eventType: 'payment.succeeded',
      idempotencyKey: 'key_123',
      payload: {},
    });

    expect(result).toEqual(existing);
    expect(webhookRepo.save).not.toHaveBeenCalled();
  });

  it('should return existing event for duplicate source+externalId', async () => {
    const existing = {
      id: 'existing-2',
      source: 'stripe',
      externalId: 'evt_456',
      status: 'processed',
    };
    webhookRepo.findOne.mockResolvedValue(existing);

    const result = await service.handle({
      source: 'stripe',
      eventType: 'payment.failed',
      externalId: 'evt_456',
      payload: {},
    });

    expect(result).toEqual(existing);
  });
});
