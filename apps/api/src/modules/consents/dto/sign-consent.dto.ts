import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, MinLength } from 'class-validator';

export class SignConsentDto {
  @ApiProperty()
  @IsUUID()
  consentFormId!: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  signatureData!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ipAddress?: string;
}
