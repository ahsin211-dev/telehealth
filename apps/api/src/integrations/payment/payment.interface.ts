export interface CreateSubscriptionInput {
  patientId: string;
  planId: string;
  planName: string;
  amountCents: number;
  currency?: string;
  billingInterval?: string;
  paymentMethodToken: string;
  idempotencyKey: string;
}

export interface ProcessPaymentInput {
  patientId: string;
  amountCents: number;
  currency?: string;
  paymentMethodToken: string;
  idempotencyKey: string;
  subscriptionId?: string;
}

export interface RefundPaymentInput {
  externalPaymentId: string;
  amountCents: number;
  reason?: string;
  idempotencyKey: string;
}

export interface PaymentAdapter {
  readonly providerName: string;
  createSubscription(input: CreateSubscriptionInput): Promise<{ externalSubscriptionId: string; status: string }>;
  cancelSubscription(externalSubscriptionId: string): Promise<{ success: boolean }>;
  processPayment(input: ProcessPaymentInput): Promise<{ externalPaymentId: string; status: string }>;
  refundPayment(input: RefundPaymentInput): Promise<{ externalRefundId: string; status: string }>;
  handleWebhook(payload: Record<string, unknown>, signature: string): Promise<{ eventType: string; data: Record<string, unknown> }>;
  verifyWebhookSignature(payload: string | Buffer, signature: string): boolean;
}
