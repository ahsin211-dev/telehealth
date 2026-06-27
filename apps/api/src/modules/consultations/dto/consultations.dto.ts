import {
  IsString,
  IsOptional,
  IsUUID,
  IsEnum,
  MaxLength,
} from 'class-validator';
import { ConsultationStatus } from '@telehealth/shared';

export class CreateConsultationDto {
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  chiefComplaint?: string;

  @IsOptional()
  @IsUUID()
  providerId?: string;
}

export class UpdateConsultationStatusDto {
  @IsEnum(ConsultationStatus)
  status!: ConsultationStatus;

  @IsOptional()
  @IsString()
  note?: string;
}

export class AddClinicalNoteDto {
  @IsOptional()
  @IsString()
  subjective?: string;

  @IsOptional()
  @IsString()
  objective?: string;

  @IsOptional()
  @IsString()
  assessment?: string;

  @IsOptional()
  @IsString()
  plan?: string;
}

export class ApprovePrescriptionDto {
  @IsUUID()
  prescriptionId!: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
