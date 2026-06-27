import { IsOptional, IsString } from 'class-validator';

export class WebhookHeadersDto {
  @IsOptional()
  @IsString()
  'x-idempotency-key'?: string;

  @IsOptional()
  @IsString()
  'x-webhook-signature'?: string;
}
