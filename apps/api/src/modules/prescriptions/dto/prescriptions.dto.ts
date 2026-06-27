import {
  IsUUID,
  IsOptional,
  IsArray,
  ValidateNested,
  IsString,
  IsInt,
  Min,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class PrescriptionItemDto {
  @IsString()
  @MaxLength(200)
  medicationName!: string;

  @IsOptional()
  @IsString()
  ndc?: string;

  @IsString()
  dosage!: string;

  @IsString()
  frequency!: string;

  @IsInt()
  @Min(1)
  quantity!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  refills?: number;

  @IsOptional()
  @IsString()
  instructions?: string;
}

export class CreatePrescriptionDto {
  @IsOptional()
  @IsUUID()
  consultationId?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PrescriptionItemDto)
  items!: PrescriptionItemDto[];
}

export class SubmitToPharmacyDto {
  @IsUUID()
  pharmacyId!: string;

  @IsOptional()
  shippingAddress?: Record<string, string>;
}
