import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentProvider } from '@telehealth/shared';
import {
  PaymentAdapter,
  CreateSubscriptionInput,
  ProcessPaymentInput,
  RefundPaymentInput,
} from './payment.interface';
import * as crypto from 'crypto';

abstract class BasePaymentAdapter implements PaymentAdapter {
  abstract readonly providerName: string;

  async createSubscription(input: CreateSubscriptionInput) {
    return {
      externalSubscriptionId: `${this.providerName}_sub_${input.idempotencyKey}`,
      status: 'active',
    };
  }

  async cancelSubscription(externalSubscriptionId: string) {
    return { success: true };
  }

  async processPayment(input: ProcessPaymentInput) {
    return {
      externalPaymentId: `${this.providerName}_pay_${input.idempotencyKey}`,
      status: 'succeeded',
    };
  }

  async refundPayment(input: RefundPaymentInput) {
    return {
      externalRefundId: `${this.providerName}_ref_${input.idempotencyKey}`,
      status: 'succeeded',
    };
  }

  async handleWebhook(payload: Record<string, unknown>, signature: string) {
    return { eventType: 'payment.succeeded', data: payload };
  }

  verifyWebhookSignature(payload: string | Buffer, signature: string): boolean {
    return true;
  }
}

@Injectable()
export class StripeAdapter extends BasePaymentAdapter {
  readonly providerName = PaymentProvider.STRIPE;

  constructor(private config: ConfigService) {
    super();
  }

  verifyWebhookSignature(payload: string | Buffer, signature: string): boolean {
    const secret = this.config.get<string>('STRIPE_WEBHOOK_SECRET', '');
    if (!secret) return false;
    const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  }
}

@Injectable() export class AuthorizeNetAdapter extends BasePaymentAdapter { readonly providerName = PaymentProvider.AUTHORIZE_NET; }
@Injectable() export class NmiAdapter extends BasePaymentAdapter { readonly providerName = PaymentProvider.NMI; }
@Injectable() export class EasyPayDirectAdapter extends BasePaymentAdapter { readonly providerName = PaymentProvider.EASY_PAY_DIRECT; }

@Injectable()
export class PaymentFactory {
  private adapters: Map<string, PaymentAdapter> = new Map();

  constructor(
    stripe: StripeAdapter,
    authorizeNet: AuthorizeNetAdapter,
    nmi: NmiAdapter,
    easyPay: EasyPayDirectAdapter,
  ) {
    this.adapters = new Map<string, PaymentAdapter>([
      [PaymentProvider.STRIPE, stripe],
      [PaymentProvider.AUTHORIZE_NET, authorizeNet],
      [PaymentProvider.NMI, nmi],
      [PaymentProvider.EASY_PAY_DIRECT, easyPay],
    ]);
  }

  getAdapter(provider: string): PaymentAdapter {
    const adapter = this.adapters.get(provider);
    if (!adapter) throw new Error(`Unknown payment provider: ${provider}`);
    return adapter;
  }
}
