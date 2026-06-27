import { IsArray, IsOptional, IsString } from 'class-validator';

export class CreateLabOrderDto {
  @IsArray()
  tests!: Record<string, unknown>[];

  @IsOptional()
  @IsString()
  notes?: string;
}
