import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Consultation } from '../../entities/consultation.entity';
import { ClinicalNote } from '../../entities/clinical-note.entity';
import { Prescription } from '../../entities/prescription.entity';
import { Patient } from '../../entities/patient.entity';
import { ProviderAssignment } from '../../entities/provider-assignment.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PhiAccessGuard } from '../../common/guards/phi-access.guard';
import { ConsultationsService } from './consultations.service';
import { ConsultationsController } from './consultations.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Consultation,
      ClinicalNote,
      Prescription,
      Patient,
      ProviderAssignment,
    ]),
  ],
  controllers: [ConsultationsController],
  providers: [ConsultationsService, JwtAuthGuard, RolesGuard, PhiAccessGuard],
  exports: [ConsultationsService],
})
export class ConsultationsModule {}
