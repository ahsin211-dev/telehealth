import { IsArray, IsUUID } from 'class-validator';

export class SubmitEligibilityDto {
  @IsUUID()
  questionnaireId!: string;

  @IsArray()
  answers!: Record<string, unknown>[];
}
