import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsObject, IsOptional, IsUUID } from 'class-validator';

export class AssignProviderDto {
  @ApiProperty()
  @IsUUID()
  patientId!: string;

  @ApiProperty()
  @IsUUID()
  providerId!: string;

  @ApiPropertyOptional()
  @IsOptional()
  providerNetwork?: string;
}

export class UpdateAvailabilityDto {
  @ApiProperty()
  @IsBoolean()
  isAvailable!: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  availability?: Record<string, unknown>;
}
