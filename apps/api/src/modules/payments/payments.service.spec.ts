import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PaymentsService } from './payments.service';
import { Payment } from '../../database/entities/payment.entity';
import { Refund } from '../../database/entities/payment.entity';
import { PaymentFactory } from '../../integrations/payments/payment.adapters';
import { IntegrationLogService } from '../integration-log/integration-log.service';
import { PaymentStatus } from '@telehealth/shared';

describe('PaymentsService', () => {
  let service: PaymentsService;
  let paymentRepo: { save: jest.Mock; create: jest.Mock; findOne: jest.Mock };
  let mockAdapter: { processPayment: jest.Mock; refundPayment: jest.Mock };

  beforeEach(async () => {
    paymentRepo = {
      save: jest.fn((p) => Promise.resolve({ ...p, id: 'payment-1' })),
      create: jest.fn((p) => p),
      findOne: jest.fn(),
    };
    mockAdapter = {
      processPayment: jest.fn().mockResolvedValue({
        externalPaymentId: 'ext_pay_123',
        status: 'succeeded',
      }),
      refundPayment: jest.fn().mockResolvedValue({
        externalRefundId: 'ext_ref_123',
        status: 'pending',
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
        { provide: getRepositoryToken(Payment), useValue: paymentRepo },
        { provide: getRepositoryToken(Refund), useValue: { save: jest.fn(), create: jest.fn((r) => r) } },
        { provide: IntegrationLogService, useValue: { log: jest.fn() } },
        {
          provide: PaymentFactory,
          useValue: { getAdapter: jest.fn().mockReturnValue(mockAdapter) },
        },
      ],
    }).compile();

    service = module.get(PaymentsService);
  });

  it('should process payment and set succeeded status', async () => {
    const result = await service.process({
      patientId: 'patient-1',
      amount: 99.0,
      currency: 'USD',
      paymentMethodToken: 'tok_visa',
    });

    expect(mockAdapter.processPayment).toHaveBeenCalled();
    expect(result.status).toBe(PaymentStatus.SUCCEEDED);
    expect(result.externalPaymentId).toBe('ext_pay_123');
  });

  it('should set failed status when payment adapter throws', async () => {
    mockAdapter.processPayment.mockRejectedValue(new Error('Card declined'));

    const result = await service.process({
      patientId: 'patient-1',
      amount: 99.0,
      currency: 'USD',
      paymentMethodToken: 'tok_declined',
    });

    expect(result.status).toBe(PaymentStatus.FAILED);
    expect(result.failureReason).toBe('Card declined');
  });
});
