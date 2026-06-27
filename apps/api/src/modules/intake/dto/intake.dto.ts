import { IsArray, IsUUID, IsOptional, IsString } from 'class-validator';

export class SubmitIntakeDto {
  @IsUUID()
  formId!: string;

  @IsArray()
  answers!: Record<string, unknown>[];
}

export class ReviewIntakeDto {
  @IsString()
  status!: 'approved' | 'rejected' | 'needs_followup';

  @IsOptional()
  @IsString()
  notes?: string;
}
