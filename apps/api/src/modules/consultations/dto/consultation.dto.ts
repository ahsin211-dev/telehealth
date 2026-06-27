import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { ConsultationStatus } from '@telehealth/shared';

export class CreateConsultationDto {
  @ApiProperty()
  @IsUUID()
  patientId!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  providerId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  appointmentId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  providerNetwork?: string;
}

export class ReviewConsultationDto {
  @ApiProperty()
  @IsString()
  content!: string;

  @ApiPropertyOptional({ enum: ['soap', 'progress', 'assessment'] })
  @IsOptional()
  @IsEnum(['soap', 'progress', 'assessment'])
  noteType?: string;
}

export class ApproveConsultationDto {
  @ApiProperty()
  @IsBoolean()
  approved!: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateConsultationStatusDto {
  @ApiProperty({ enum: ConsultationStatus })
  @IsEnum(ConsultationStatus)
  status!: ConsultationStatus;
}
