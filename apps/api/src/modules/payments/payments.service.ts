import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { PaymentStatus, PaymentProvider } from '@telehealth/shared';
import { Payment, Refund } from '../../database/entities/payment.entity';
import { IntegrationLogService } from '../integration-log/integration-log.service';
import { PaymentFactory } from '../../integrations/payments/payment.adapters';
import { ProcessPaymentDto, RefundPaymentDto } from './dto';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment) private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(Refund) private readonly refundRepo: Repository<Refund>,
    private readonly integrationLogService: IntegrationLogService,
    private readonly paymentFactory: PaymentFactory,
  ) {}

  async findAll(patientId?: string): Promise<Payment[]> {
    const where = patientId ? { patientId } : {};
    return this.paymentRepo.find({ where, order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Payment> {
    const payment = await this.paymentRepo.findOne({ where: { id }, relations: ['refunds'] });
    if (!payment) throw new NotFoundException('Payment not found');
    return payment;
  }

  async process(dto: ProcessPaymentDto): Promise<Payment> {
    const idempotencyKey = uuidv4();
    const payment = await this.paymentRepo.save(
      this.paymentRepo.create({
        patientId: dto.patientId,
        subscriptionId: dto.subscriptionId,
        amount: dto.amount,
        currency: dto.currency ?? 'USD',
        status: PaymentStatus.PENDING,
        paymentProvider: 'stripe',
        idempotencyKey,
        paymentMethodToken: dto.paymentMethodToken,
      }),
    );

    const start = Date.now();
    try {
      const adapter = this.paymentFactory.getAdapter(PaymentProvider.STRIPE);
      const result = await adapter.processPayment({
        patientId: dto.patientId,
        amount: dto.amount,
        currency: dto.currency ?? 'USD',
        paymentMethodToken: dto.paymentMethodToken,
        idempotencyKey,
      });

      payment.externalPaymentId = result.externalPaymentId;
      payment.status =
        result.status === 'succeeded' ? PaymentStatus.SUCCEEDED : PaymentStatus.FAILED;
      payment.paidAt = payment.status === PaymentStatus.SUCCEEDED ? new Date() : undefined;

      await this.integrationLogService.log({
        integration: 'stripe',
        direction: 'outbound',
        operation: 'processPayment',
        referenceId: payment.id,
        response: result as unknown as Record<string, unknown>,
        durationMs: Date.now() - start,
      });
    } catch (error) {
      payment.status = PaymentStatus.FAILED;
      payment.failureReason = error instanceof Error ? error.message : 'Payment failed';
      await this.integrationLogService.log({
        integration: 'stripe',
        direction: 'outbound',
        operation: 'processPayment',
        referenceId: payment.id,
        status: 'error',
        durationMs: Date.now() - start,
      });
    }

    return this.paymentRepo.save(payment);
  }

  async refund(paymentId: string, dto: RefundPaymentDto, processedBy?: string): Promise<Refund> {
    const payment = await this.findOne(paymentId);
    if (!payment.externalPaymentId) {
      throw new NotFoundException('Payment has no external reference');
    }

    const adapter = this.paymentFactory.getAdapter(payment.paymentProvider as PaymentProvider);
    const result = await adapter.refundPayment({
      externalPaymentId: payment.externalPaymentId,
      amount: dto.amount,
      reason: dto.reason,
    });

    const refund = await this.refundRepo.save(
      this.refundRepo.create({
        paymentId,
        amount: dto.amount,
        currency: payment.currency,
        status: result.status,
        externalRefundId: result.externalRefundId,
        reason: dto.reason,
        processedBy,
        processedAt: new Date(),
      }),
    );

    payment.status =
      dto.amount >= Number(payment.amount)
        ? PaymentStatus.REFUNDED
        : PaymentStatus.PARTIALLY_REFUNDED;
    await this.paymentRepo.save(payment);

    return refund;
  }
}
