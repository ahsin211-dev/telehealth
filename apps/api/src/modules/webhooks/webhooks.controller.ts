import {
  Controller,
  Post,
  Body,
  Headers,
  Req,
  RawBodyRequest,
} from '@nestjs/common';
import { Request } from 'express';
import { WebhooksService } from './webhooks.service';
import { Public } from '../../common/decorators';

@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  @Public()
  @Post('provider')
  handleProviderWebhook(
    @Body() payload: Record<string, unknown>,
    @Headers('x-idempotency-key') idempotencyKey?: string,
    @Headers('x-webhook-signature') signature?: string,
  ) {
    return this.webhooksService.handleProviderWebhook(payload, idempotencyKey, signature);
  }

  @Public()
  @Post('pharmacy')
  handlePharmacyWebhook(
    @Body() payload: Record<string, unknown>,
    @Headers('x-idempotency-key') idempotencyKey?: string,
    @Headers('x-webhook-signature') signature?: string,
  ) {
    return this.webhooksService.handlePharmacyWebhook(payload, idempotencyKey, signature);
  }

  @Public()
  @Post('payment')
  handlePaymentWebhook(
    @Body() payload: Record<string, unknown>,
    @Req() req: RawBodyRequest<Request>,
    @Headers('x-idempotency-key') idempotencyKey?: string,
    @Headers('stripe-signature') stripeSignature?: string,
    @Headers('x-webhook-signature') webhookSignature?: string,
  ) {
    const rawBody = req.rawBody ?? JSON.stringify(payload);
    const signature = stripeSignature ?? webhookSignature;
    return this.webhooksService.handlePaymentWebhook(
      payload,
      rawBody,
      idempotencyKey,
      signature,
    );
  }
}
