export interface CreateSubscriptionInput {
  patientId: string;
  plan: string;
  amount: number;
  currency: string;
  paymentMethodToken: string;
  billingInterval: string;
}

export interface ProcessPaymentInput {
  patientId: string;
  amount: number;
  currency: string;
  paymentMethodToken: string;
  idempotencyKey: string;
  description?: string;
}

export interface RefundPaymentInput {
  externalPaymentId: string;
  amount: number;
  reason?: string;
}

export interface PaymentAdapter {
  readonly providerName: string;
  createSubscription(input: CreateSubscriptionInput): Promise<{ externalSubscriptionId: string }>;
  cancelSubscription(externalSubscriptionId: string): Promise<{ success: boolean }>;
  processPayment(input: ProcessPaymentInput): Promise<{ externalPaymentId: string; status: string }>;
  refundPayment(input: RefundPaymentInput): Promise<{ externalRefundId: string; status: string }>;
  handleWebhook(payload: Record<string, unknown>, signature: string): Promise<{ eventType: string; data: Record<string, unknown> }>;
  verifyWebhookSignature(payload: string | Buffer, signature: string): boolean;
}
