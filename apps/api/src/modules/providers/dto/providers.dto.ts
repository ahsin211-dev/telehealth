import { IsObject, IsOptional, IsBoolean } from 'class-validator';

export class UpdateAvailabilityDto {
  @IsObject()
  availability!: Record<string, unknown>;

  @IsOptional()
  @IsBoolean()
  acceptingPatients?: boolean;
}
