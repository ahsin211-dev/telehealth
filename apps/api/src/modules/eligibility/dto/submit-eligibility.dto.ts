import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsString, IsUUID, ValidateNested } from 'class-validator';

export class EligibilityAnswerDto {
  @ApiProperty()
  @IsString()
  questionId!: string;

  @ApiProperty()
  answer!: string | boolean | number;
}

export class SubmitEligibilityDto {
  @ApiProperty()
  @IsUUID()
  questionnaireId!: string;

  @ApiProperty({ type: [EligibilityAnswerDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EligibilityAnswerDto)
  answers!: EligibilityAnswerDto[];
}
