import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Subscription } from '../../database/entities/payment.entity';
import {
  PaymentFactory,
  StripeAdapter,
  AuthorizeNetAdapter,
  NmiAdapter,
  EasyPayDirectAdapter,
  FrameAdapter,
} from '../../integrations/payments/payment.adapters';
import { SubscriptionsController } from './subscriptions.controller';
import { SubscriptionsService } from './subscriptions.service';

@Module({
  imports: [TypeOrmModule.forFeature([Subscription])],
  controllers: [SubscriptionsController],
  providers: [
    SubscriptionsService,
    PaymentFactory,
    StripeAdapter,
    AuthorizeNetAdapter,
    NmiAdapter,
    EasyPayDirectAdapter,
    FrameAdapter,
  ],
  exports: [SubscriptionsService],
})
export class SubscriptionsModule {}
