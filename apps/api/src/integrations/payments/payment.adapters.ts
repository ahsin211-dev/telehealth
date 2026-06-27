import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { PaymentProvider } from '@telehealth/shared';
import {
  PaymentAdapter,
  CreateSubscriptionInput,
  ProcessPaymentInput,
  RefundPaymentInput,
} from './payment.interface';

@Injectable()
export class StripeAdapter implements PaymentAdapter {
  readonly providerName: PaymentProvider = PaymentProvider.STRIPE;
  private stripe: Stripe;

  constructor(private config: ConfigService) {
    const key = this.config.get<string>('STRIPE_SECRET_KEY') || 'sk_test_placeholder';
    this.stripe = new Stripe(key);
  }

  async createSubscription(input: CreateSubscriptionInput) {
    const customer = await this.stripe.customers.create({
      metadata: { patientId: input.patientId },
    });
    const price = await this.stripe.prices.create({
      unit_amount: Math.round(input.amount * 100),
      currency: input.currency,
      recurring: { interval: input.billingInterval as Stripe.Price.Recurring.Interval },
      product_data: { name: input.plan },
    });
    const subscription = await this.stripe.subscriptions.create({
      customer: customer.id,
      items: [{ price: price.id }],
      default_payment_method: input.paymentMethodToken,
      metadata: { patientId: input.patientId },
    });
    return { externalSubscriptionId: subscription.id };
  }

  async cancelSubscription(externalSubscriptionId: string) {
    await this.stripe.subscriptions.cancel(externalSubscriptionId);
    return { success: true };
  }

  async processPayment(input: ProcessPaymentInput) {
    const intent = await this.stripe.paymentIntents.create(
      {
        amount: Math.round(input.amount * 100),
        currency: input.currency,
        payment_method: input.paymentMethodToken,
        confirm: true,
        metadata: { patientId: input.patientId },
        description: input.description,
      },
      { idempotencyKey: input.idempotencyKey },
    );
    return { externalPaymentId: intent.id, status: intent.status };
  }

  async refundPayment(input: RefundPaymentInput) {
    const refund = await this.stripe.refunds.create({
      payment_intent: input.externalPaymentId,
      amount: Math.round(input.amount * 100),
      reason: 'requested_by_customer',
    });
    return { externalRefundId: refund.id, status: refund.status || 'pending' };
  }

  async handleWebhook(payload: Record<string, unknown>, signature: string) {
    const secret = this.config.get<string>('STRIPE_WEBHOOK_SECRET') || '';
    const event = this.stripe.webhooks.constructEvent(
      JSON.stringify(payload),
      signature,
      secret,
    );
    return { eventType: event.type, data: event.data.object as unknown as Record<string, unknown> };
  }

  verifyWebhookSignature(payload: string | Buffer, signature: string): boolean {
    try {
      const secret = this.config.get<string>('STRIPE_WEBHOOK_SECRET') || '';
      this.stripe.webhooks.constructEvent(payload, signature, secret);
      return true;
    } catch {
      return false;
    }
  }
}

@Injectable()
export class AuthorizeNetAdapter implements PaymentAdapter {
  readonly providerName: PaymentProvider = PaymentProvider.AUTHORIZE_NET;

  async createSubscription(input: CreateSubscriptionInput) {
    return { externalSubscriptionId: `anet_sub_${input.patientId}_${Date.now()}` };
  }
  async cancelSubscription() { return { success: true }; }
  async processPayment(input: ProcessPaymentInput) {
    return { externalPaymentId: `anet_pay_${input.idempotencyKey}`, status: 'succeeded' };
  }
  async refundPayment(input: RefundPaymentInput) {
    return { externalRefundId: `anet_ref_${Date.now()}`, status: 'pending' };
  }
  async handleWebhook(payload: Record<string, unknown>) {
    return { eventType: String(payload.eventType || 'payment'), data: payload };
  }
  verifyWebhookSignature(): boolean { return true; }
}

@Injectable()
export class NmiAdapter extends AuthorizeNetAdapter { readonly providerName: PaymentProvider = PaymentProvider.NMI; }
@Injectable()
export class EasyPayDirectAdapter extends AuthorizeNetAdapter { readonly providerName: PaymentProvider = PaymentProvider.EASY_PAY_DIRECT; }
@Injectable()
export class FrameAdapter extends AuthorizeNetAdapter { readonly providerName: PaymentProvider = PaymentProvider.FRAME; }

@Injectable()
export class PaymentFactory {
  constructor(
    private stripe: StripeAdapter,
    private authorizeNet: AuthorizeNetAdapter,
    private nmi: NmiAdapter,
    private easyPay: EasyPayDirectAdapter,
    private frame: FrameAdapter,
  ) {}

  getAdapter(provider: PaymentProvider): PaymentAdapter {
    const map: Record<string, PaymentAdapter> = {
      [PaymentProvider.STRIPE]: this.stripe,
      [PaymentProvider.AUTHORIZE_NET]: this.authorizeNet,
      [PaymentProvider.NMI]: this.nmi,
      [PaymentProvider.EASY_PAY_DIRECT]: this.easyPay,
      [PaymentProvider.FRAME]: this.frame,
    };
    const adapter = map[provider];
    if (!adapter) throw new Error(`Unknown payment provider: ${provider}`);
    return adapter;
  }
}
