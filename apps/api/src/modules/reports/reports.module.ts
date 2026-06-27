import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Patient } from '../../entities/patient.entity';
import { Consultation } from '../../entities/consultation.entity';
import { Prescription } from '../../entities/prescription.entity';
import { PatientConsent } from '../../entities/patient-consent.entity';
import { AuditLog } from '../../entities/audit.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Patient,
      Consultation,
      Prescription,
      PatientConsent,
      AuditLog,
    ]),
  ],
  controllers: [ReportsController],
  providers: [ReportsService, JwtAuthGuard, RolesGuard],
  exports: [ReportsService],
})
export class ReportsModule {}
