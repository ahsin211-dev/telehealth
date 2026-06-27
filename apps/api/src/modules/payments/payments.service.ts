import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  SubscriptionStatus,
  PaymentStatus,
  PaymentProvider,
  AuditAction,
} from '@telehealth/shared';
import { Subscription } from '../../entities/subscription.entity';
import { Payment } from '../../entities/payment.entity';
import { Invoice, Refund } from '../../entities/invoice.entity';
import { AuditService } from '../../common/services/audit.service';
import { PaymentFactory } from '../../integrations/payment/payment.adapters';
import {
  CreateSubscriptionDto,
  ProcessPaymentDto,
  RequestRefundDto,
} from './dto/payments.dto';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Subscription) private subscriptionRepo: Repository<Subscription>,
    @InjectRepository(Payment) private paymentRepo: Repository<Payment>,
    @InjectRepository(Invoice) private invoiceRepo: Repository<Invoice>,
    @InjectRepository(Refund) private refundRepo: Repository<Refund>,
    private paymentFactory: PaymentFactory,
    private auditService: AuditService,
  ) {}

  async createSubscription(
    patientId: string,
    userId: string,
    dto: CreateSubscriptionDto,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const existing = await this.paymentRepo.findOne({
      where: { idempotencyKey: dto.idempotencyKey },
    });
    if (existing) {
      const subscription = await this.subscriptionRepo.findOne({
        where: { id: existing.subscriptionId ?? undefined },
      });
      return { subscription, payment: existing, idempotent: true };
    }

    const provider = dto.paymentProvider ?? PaymentProvider.STRIPE;
    const adapter = this.paymentFactory.getAdapter(provider);

    const result = await adapter.createSubscription({
      patientId,
      planId: dto.planId,
      planName: dto.planName,
      amountCents: dto.amountCents,
      currency: dto.currency,
      billingInterval: dto.billingInterval,
      paymentMethodToken: dto.paymentMethodToken,
      idempotencyKey: dto.idempotencyKey,
    });

    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const subscription = this.subscriptionRepo.create({
      patientId,
      status: result.status as SubscriptionStatus,
      paymentProvider: provider,
      externalSubscriptionId: result.externalSubscriptionId,
      planId: dto.planId,
      planName: dto.planName,
      amountCents: dto.amountCents,
      currency: dto.currency ?? 'USD',
      billingInterval: dto.billingInterval ?? 'monthly',
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
    });
    await this.subscriptionRepo.save(subscription);

    const payment = this.paymentRepo.create({
      patientId,
      subscriptionId: subscription.id,
      status: PaymentStatus.SUCCEEDED,
      provider,
      idempotencyKey: dto.idempotencyKey,
      amountCents: dto.amountCents,
      currency: dto.currency ?? 'USD',
      paymentMethodToken: dto.paymentMethodToken,
    });
    await this.paymentRepo.save(payment);

    const invoiceNumber = `INV-${Date.now()}-${patientId.slice(0, 8)}`;
    const invoice = this.invoiceRepo.create({
      patientId,
      subscriptionId: subscription.id,
      invoiceNumber,
      amountCents: dto.amountCents,
      currency: dto.currency ?? 'USD',
      status: 'paid',
      paidAt: now,
    });
    await this.invoiceRepo.save(invoice);

    await this.auditService.log({
      userId,
      action: AuditAction.PAYMENT,
      resource: 'subscription',
      resourceId: subscription.id,
      metadata: { planId: dto.planId, amountCents: dto.amountCents },
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    });

    return { subscription, payment, invoice };
  }

  async processPayment(
    patientId: string,
    userId: string,
    dto: ProcessPaymentDto,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const existing = await this.paymentRepo.findOne({
      where: { idempotencyKey: dto.idempotencyKey },
    });
    if (existing) {
      return { payment: existing, idempotent: true };
    }

    const provider = dto.paymentProvider ?? PaymentProvider.STRIPE;
    const adapter = this.paymentFactory.getAdapter(provider);

    const result = await adapter.processPayment({
      patientId,
      amountCents: dto.amountCents,
      currency: dto.currency,
      paymentMethodToken: dto.paymentMethodToken,
      idempotencyKey: dto.idempotencyKey,
      subscriptionId: dto.subscriptionId,
    });

    const payment = this.paymentRepo.create({
      patientId,
      subscriptionId: dto.subscriptionId ?? null,
      status: result.status as PaymentStatus,
      provider,
      externalPaymentId: result.externalPaymentId,
      idempotencyKey: dto.idempotencyKey,
      amountCents: dto.amountCents,
      currency: dto.currency ?? 'USD',
      paymentMethodToken: dto.paymentMethodToken,
    });
    await this.paymentRepo.save(payment);

    await this.auditService.log({
      userId,
      action: AuditAction.PAYMENT,
      resource: 'payment',
      resourceId: payment.id,
      metadata: { amountCents: dto.amountCents },
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    });

    return { payment };
  }

  async getInvoices(patientId: string, userId: string) {
    const invoices = await this.invoiceRepo.find({
      where: { patientId },
      order: { createdAt: 'DESC' },
    });

    await this.auditService.log({
      userId,
      action: AuditAction.READ,
      resource: 'invoice',
      resourceId: patientId,
    });

    return invoices;
  }

  async requestRefund(
    userId: string,
    dto: RequestRefundDto,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const existingRefund = await this.refundRepo.findOne({
      where: { externalRefundId: dto.idempotencyKey },
    });
    if (existingRefund) {
      return { refund: existingRefund, idempotent: true };
    }

    const payment = await this.paymentRepo.findOne({
      where: { id: dto.paymentId },
    });
    if (!payment) throw new NotFoundException('Payment not found');

    if (payment.status !== PaymentStatus.SUCCEEDED) {
      throw new ConflictException('Payment is not eligible for refund');
    }

    const adapter = this.paymentFactory.getAdapter(payment.provider);
    const result = await adapter.refundPayment({
      externalPaymentId: payment.externalPaymentId!,
      amountCents: dto.amountCents,
      reason: dto.reason,
      idempotencyKey: dto.idempotencyKey,
    });

    const refund = this.refundRepo.create({
      paymentId: payment.id,
      amountCents: dto.amountCents,
      status: result.status,
      externalRefundId: result.externalRefundId,
      reason: dto.reason ?? null,
      processedBy: userId,
    });
    await this.refundRepo.save(refund);

    payment.status =
      dto.amountCents >= payment.amountCents
        ? PaymentStatus.REFUNDED
        : PaymentStatus.PARTIALLY_REFUNDED;
    await this.paymentRepo.save(payment);

    await this.auditService.log({
      userId,
      action: AuditAction.PAYMENT,
      resource: 'refund',
      resourceId: refund.id,
      metadata: { paymentId: dto.paymentId, amountCents: dto.amountCents },
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    });

    return { refund };
  }
}
