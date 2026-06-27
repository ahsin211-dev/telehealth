import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { PatientStatus } from '@telehealth/shared';

export class UpdatePatientDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiPropertyOptional({ enum: PatientStatus })
  @IsOptional()
  @IsEnum(PatientStatus)
  status?: PatientStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  providerNetwork?: string;
}

export class UpdateOnboardingDto {
  @ApiPropertyOptional()
  @IsOptional()
  onboardingStep?: number;

  @ApiPropertyOptional()
  @IsOptional()
  onboardingCompleted?: boolean;
}
