import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Patient } from '../../database/entities/patient.entity';
import { Payment } from '../../database/entities/payment.entity';
import {
  ProviderNetworkFactory,
  MdiHealthAdapter,
  OpenLoopAdapter,
  WheelAdapter,
  SteadyMdAdapter,
  HealthieAdapter,
  BelugaAdapter,
  InternalProviderAdapter,
} from '../../integrations/provider-networks/provider-network.adapters';
import {
  PaymentFactory,
  StripeAdapter,
  AuthorizeNetAdapter,
  NmiAdapter,
  EasyPayDirectAdapter,
  FrameAdapter,
} from '../../integrations/payments/payment.adapters';
import { NotificationsModule } from '../notifications/notifications.module';
import { NotificationsProcessor } from './processors/notifications.processor';
import { ProviderSyncProcessor } from './processors/provider-sync.processor';
import { PaymentRetriesProcessor } from './processors/payment-retries.processor';

@Module({
  imports: [
    BullModule.registerQueue(
      { name: 'notifications' },
      { name: 'provider-sync' },
      { name: 'payment-retries' },
    ),
    TypeOrmModule.forFeature([Patient, Payment]),
    NotificationsModule,
  ],
  providers: [
    NotificationsProcessor,
    ProviderSyncProcessor,
    PaymentRetriesProcessor,
    ProviderNetworkFactory,
    MdiHealthAdapter,
    OpenLoopAdapter,
    WheelAdapter,
    SteadyMdAdapter,
    HealthieAdapter,
    BelugaAdapter,
    InternalProviderAdapter,
    PaymentFactory,
    StripeAdapter,
    AuthorizeNetAdapter,
    NmiAdapter,
    EasyPayDirectAdapter,
    FrameAdapter,
  ],
})
export class JobsModule {}
