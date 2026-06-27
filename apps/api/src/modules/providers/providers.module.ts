import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Provider } from '../../entities/provider.entity';
import { ProviderAssignment } from '../../entities/provider-assignment.entity';
import { Patient } from '../../entities/patient.entity';
import { Consultation } from '../../entities/consultation.entity';
import { IntakeAnswer } from '../../entities/intake-answer.entity';
import { EligibilityResult } from '../../entities/eligibility-result.entity';
import { Prescription } from '../../entities/prescription.entity';
import { ClinicalNote } from '../../entities/clinical-note.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PhiAccessGuard } from '../../common/guards/phi-access.guard';
import { ProvidersService } from './providers.service';
import { ProvidersController } from './providers.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Provider,
      ProviderAssignment,
      Patient,
      Consultation,
      IntakeAnswer,
      EligibilityResult,
      Prescription,
      ClinicalNote,
    ]),
  ],
  controllers: [ProvidersController],
  providers: [ProvidersService, JwtAuthGuard, RolesGuard, PhiAccessGuard],
  exports: [ProvidersService],
})
export class ProvidersModule {}
