import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WebhookEvent } from '../../entities/integration.entity';
import { Consultation } from '../../entities/consultation.entity';
import { PharmacyOrder } from '../../entities/pharmacy-order.entity';
import { Payment } from '../../entities/payment.entity';
import { IntegrationsModule } from '../../integrations/integrations.module';
import { WebhooksService } from './webhooks.service';
import { WebhooksController } from './webhooks.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([WebhookEvent, Consultation, PharmacyOrder, Payment]),
    IntegrationsModule,
  ],
  controllers: [WebhooksController],
  providers: [WebhooksService],
  exports: [WebhooksService],
})
export class WebhooksModule {}
