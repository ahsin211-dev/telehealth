import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Job } from 'bullmq';
import { Repository } from 'typeorm';
import { PaymentStatus, PaymentProvider } from '@telehealth/shared';
import { Payment } from '../../../database/entities/payment.entity';
import { PaymentFactory } from '../../../integrations/payments/payment.adapters';
import { IntegrationLogService } from '../../integration-log/integration-log.service';

export interface PaymentRetryJobData {
  paymentId: string;
}

@Processor('payment-retries')
export class PaymentRetriesProcessor extends WorkerHost {
  private readonly logger = new Logger(PaymentRetriesProcessor.name);

  constructor(
    @InjectRepository(Payment) private readonly paymentRepo: Repository<Payment>,
    private readonly paymentFactory: PaymentFactory,
    private readonly integrationLogService: IntegrationLogService,
  ) {
    super();
  }

  async process(job: Job<PaymentRetryJobData>): Promise<void> {
    this.logger.log(`Processing payment retry job ${job.id}`);
    const payment = await this.paymentRepo.findOne({ where: { id: job.data.paymentId } });
    if (!payment || !payment.paymentMethodToken) return;

    const start = Date.now();
    try {
      const adapter = this.paymentFactory.getAdapter(payment.paymentProvider as PaymentProvider);
      const result = await adapter.processPayment({
        patientId: payment.patientId,
        amount: Number(payment.amount),
        currency: payment.currency,
        paymentMethodToken: payment.paymentMethodToken,
        idempotencyKey: `${payment.idempotencyKey}-retry-${job.attemptsMade}`,
      });

      payment.externalPaymentId = result.externalPaymentId;
      payment.status =
        result.status === 'succeeded' ? PaymentStatus.SUCCEEDED : PaymentStatus.FAILED;
      payment.paidAt = payment.status === PaymentStatus.SUCCEEDED ? new Date() : undefined;
      await this.paymentRepo.save(payment);

      await this.integrationLogService.log({
        integration: payment.paymentProvider,
        direction: 'outbound',
        operation: 'retryPayment',
        referenceId: payment.id,
        response: result as unknown as Record<string, unknown>,
        durationMs: Date.now() - start,
      });
    } catch (error) {
      payment.status = PaymentStatus.FAILED;
      payment.failureReason = error instanceof Error ? error.message : 'Retry failed';
      await this.paymentRepo.save(payment);

      await this.integrationLogService.log({
        integration: payment.paymentProvider,
        direction: 'outbound',
        operation: 'retryPayment',
        referenceId: payment.id,
        status: 'error',
        durationMs: Date.now() - start,
      });
      throw error;
    }
  }
}
