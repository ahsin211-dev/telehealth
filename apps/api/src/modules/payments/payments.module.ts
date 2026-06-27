import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Payment, Refund } from '../../database/entities/payment.entity';
import {
  PaymentFactory,
  StripeAdapter,
  AuthorizeNetAdapter,
  NmiAdapter,
  EasyPayDirectAdapter,
  FrameAdapter,
} from '../../integrations/payments/payment.adapters';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';

@Module({
  imports: [TypeOrmModule.forFeature([Payment, Refund])],
  controllers: [PaymentsController],
  providers: [
    PaymentsService,
    PaymentFactory,
    StripeAdapter,
    AuthorizeNetAdapter,
    NmiAdapter,
    EasyPayDirectAdapter,
    FrameAdapter,
  ],
  exports: [PaymentsService],
})
export class PaymentsModule {}
