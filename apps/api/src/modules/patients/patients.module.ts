import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Patient } from '../../entities/patient.entity';
import { PatientProfile } from '../../entities/patient-profile.entity';
import { ProviderAssignment } from '../../entities/provider-assignment.entity';
import { Provider } from '../../entities/provider.entity';
import { Consultation } from '../../entities/consultation.entity';
import { Appointment } from '../../entities/appointment.entity';
import { Prescription } from '../../entities/prescription.entity';
import { IntegrationsModule } from '../../integrations/integrations.module';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PhiAccessGuard } from '../../common/guards/phi-access.guard';
import { PatientsService } from './patients.service';
import { PatientsController } from './patients.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Patient,
      PatientProfile,
      ProviderAssignment,
      Provider,
      Consultation,
      Appointment,
      Prescription,
    ]),
    IntegrationsModule,
  ],
  controllers: [PatientsController],
  providers: [PatientsService, JwtAuthGuard, RolesGuard, PhiAccessGuard],
  exports: [PatientsService],
})
export class PatientsModule {}
