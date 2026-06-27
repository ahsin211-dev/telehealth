import {
  IsString,
  IsInt,
  Min,
  IsOptional,
  IsEnum,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { PaymentProvider } from '@telehealth/shared';

export class CreateSubscriptionDto {
  @IsString()
  planId!: string;

  @IsString()
  @MaxLength(200)
  planName!: string;

  @IsInt()
  @Min(1)
  amountCents!: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsString()
  billingInterval?: string;

  @IsString()
  paymentMethodToken!: string;

  @IsString()
  idempotencyKey!: string;

  @IsOptional()
  @IsEnum(PaymentProvider)
  paymentProvider?: PaymentProvider;
}

export class ProcessPaymentDto {
  @IsInt()
  @Min(1)
  amountCents!: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsString()
  paymentMethodToken!: string;

  @IsString()
  idempotencyKey!: string;

  @IsOptional()
  @IsUUID()
  subscriptionId?: string;

  @IsOptional()
  @IsEnum(PaymentProvider)
  paymentProvider?: PaymentProvider;
}

export class RequestRefundDto {
  @IsUUID()
  paymentId!: string;

  @IsInt()
  @Min(1)
  amountCents!: number;

  @IsOptional()
  @IsString()
  reason?: string;

  @IsString()
  idempotencyKey!: string;
}
