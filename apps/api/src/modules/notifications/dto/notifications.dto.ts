import {
  IsUUID,
  IsString,
  IsOptional,
  IsEnum,
  MaxLength,
} from 'class-validator';
import { NotificationChannel } from '@telehealth/shared';

export class SendNotificationDto {
  @IsUUID()
  userId!: string;

  @IsEnum(NotificationChannel)
  channel!: NotificationChannel;

  @IsString()
  @MaxLength(200)
  title!: string;

  @IsString()
  body!: string;

  @IsOptional()
  metadata?: Record<string, unknown>;
}
