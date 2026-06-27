import {
  IsUUID,
  IsString,
  IsOptional,
  MaxLength,
} from 'class-validator';

export class SendMessageDto {
  @IsUUID()
  recipientId!: string;

  @IsString()
  @MaxLength(200)
  subject!: string;

  @IsString()
  body!: string;

  @IsOptional()
  @IsUUID()
  consultationId?: string;
}
