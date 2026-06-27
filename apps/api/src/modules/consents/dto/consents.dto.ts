import { IsUUID, IsString } from 'class-validator';

export class SignConsentDto {
  @IsUUID()
  consentFormId!: string;

  @IsString()
  signatureData!: string;
}
