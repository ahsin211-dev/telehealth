import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaymentProvider, SubscriptionStatus } from '@telehealth/shared';
import { Subscription } from '../../database/entities/payment.entity';
import { PaymentFactory } from '../../integrations/payments/payment.adapters';
import { CreateSubscriptionDto } from './dto';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(Subscription) private readonly subscriptionRepo: Repository<Subscription>,
    private readonly paymentFactory: PaymentFactory,
  ) {}

  async findAll(patientId?: string): Promise<Subscription[]> {
    const where = patientId ? { patientId } : {};
    return this.subscriptionRepo.find({ where, order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Subscription> {
    const subscription = await this.subscriptionRepo.findOne({ where: { id } });
    if (!subscription) throw new NotFoundException('Subscription not found');
    return subscription;
  }

  async create(dto: CreateSubscriptionDto): Promise<Subscription> {
    const adapter = this.paymentFactory.getAdapter(PaymentProvider.STRIPE);
    const result = await adapter.createSubscription({
      patientId: dto.patientId,
      plan: dto.plan,
      amount: dto.amount,
      currency: dto.currency ?? 'USD',
      paymentMethodToken: dto.paymentMethodToken,
      billingInterval: dto.billingInterval ?? 'month',
    });

    return this.subscriptionRepo.save(
      this.subscriptionRepo.create({
        patientId: dto.patientId,
        plan: dto.plan,
        amount: dto.amount,
        currency: dto.currency ?? 'USD',
        billingInterval: dto.billingInterval ?? 'month',
        paymentProvider: PaymentProvider.STRIPE,
        externalSubscriptionId: result.externalSubscriptionId,
        status: SubscriptionStatus.ACTIVE,
        currentPeriodStart: new Date(),
      }),
    );
  }

  async cancel(id: string): Promise<Subscription> {
    const subscription = await this.findOne(id);
    if (subscription.externalSubscriptionId) {
      const adapter = this.paymentFactory.getAdapter(
        subscription.paymentProvider as PaymentProvider,
      );
      await adapter.cancelSubscription(subscription.externalSubscriptionId);
    }
    subscription.status = SubscriptionStatus.CANCELLED;
    subscription.cancelledAt = new Date();
    return this.subscriptionRepo.save(subscription);
  }
}
