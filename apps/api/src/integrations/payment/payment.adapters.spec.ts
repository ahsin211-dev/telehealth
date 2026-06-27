import { PaymentFactory, StripeAdapter } from './payment.adapters';
import { PaymentProvider } from '@telehealth/shared';

describe('PaymentFactory', () => {
  let factory: PaymentFactory;

  beforeEach(() => {
    const stripe = new StripeAdapter({ get: () => 'test-secret' } as never);
    factory = new PaymentFactory(stripe, stripe as never, stripe as never, stripe as never);
  });

  it('should return stripe adapter', () => {
    const adapter = factory.getAdapter(PaymentProvider.STRIPE);
    expect(adapter.providerName).toBe(PaymentProvider.STRIPE);
  });

  it('should process payment with idempotency key', async () => {
    const adapter = factory.getAdapter(PaymentProvider.STRIPE);
    const result = await adapter.processPayment({
      patientId: 'patient-1',
      amountCents: 4999,
      paymentMethodToken: 'tok_visa',
      idempotencyKey: 'key-123',
    });
    expect(result.status).toBe('succeeded');
    expect(result.externalPaymentId).toContain('stripe');
  });

  it('should throw for unknown provider', () => {
    expect(() => factory.getAdapter('unknown')).toThrow('Unknown payment provider');
  });
});
