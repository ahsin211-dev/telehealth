import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsUUID, ValidateNested } from 'class-validator';

export class IntakeAnswerDto {
  @ApiProperty()
  @IsUUID()
  questionId!: string;

  @ApiProperty()
  answer!: string | boolean | number | string[];
}

export class SubmitIntakeDto {
  @ApiProperty()
  @IsUUID()
  formId!: string;

  @ApiProperty({ type: [IntakeAnswerDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => IntakeAnswerDto)
  answers!: IntakeAnswerDto[];
}
