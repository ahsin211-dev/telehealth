import { Controller, Post, Get, Body, Headers, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@telehealth/shared';
import { Public, Roles } from '../../common/decorators';
import { WebhooksService } from './webhooks.service';

@ApiTags('webhooks')
@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  @Public()
  @Post('stripe')
  @ApiOperation({ summary: 'Stripe webhook endpoint' })
  async stripe(
    @Body() payload: Record<string, unknown>,
    @Headers('stripe-signature') signature?: string,
  ) {
    const data = await this.webhooksService.handle({
      source: 'stripe',
      eventType: String(payload.type || 'unknown'),
      externalId: String((payload.data as Record<string, unknown>)?.object ?? ''),
      idempotencyKey: signature,
      payload,
    });
    return { success: true, data };
  }

  @Public()
  @Post('pharmacy')
  @ApiOperation({ summary: 'Pharmacy webhook endpoint' })
  async pharmacy(@Body() payload: Record<string, unknown>) {
    const data = await this.webhooksService.handle({
      source: 'pharmacy',
      eventType: String(payload.event || 'unknown'),
      externalId: String(payload.orderId || payload.id || ''),
      idempotencyKey: String(payload.idempotencyKey || ''),
      payload,
    });
    return { success: true, data };
  }

  @Public()
  @Post('provider')
  @ApiOperation({ summary: 'Provider network webhook endpoint' })
  async provider(@Body() payload: Record<string, unknown>) {
    const data = await this.webhooksService.handle({
      source: 'provider',
      eventType: String(payload.eventType || 'unknown'),
      externalId: String(payload.consultationId || payload.id || ''),
      payload,
    });
    return { success: true, data };
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List webhook events (admin)' })
  async findAll(@Query('source') source?: string) {
    const data = await this.webhooksService.findAll(source);
    return { success: true, data };
  }
}
