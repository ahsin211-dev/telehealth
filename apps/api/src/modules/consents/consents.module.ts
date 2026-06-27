import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConsentForm } from '../../entities/consent-form.entity';
import { PatientConsent } from '../../entities/patient-consent.entity';
import { Patient } from '../../entities/patient.entity';
import { ProviderAssignment } from '../../entities/provider-assignment.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PhiAccessGuard } from '../../common/guards/phi-access.guard';
import { ConsentsService } from './consents.service';
import { ConsentsController } from './consents.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([ConsentForm, PatientConsent, Patient, ProviderAssignment]),
  ],
  controllers: [ConsentsController],
  providers: [ConsentsService, JwtAuthGuard, RolesGuard, PhiAccessGuard],
  exports: [ConsentsService],
})
export class ConsentsModule {}
