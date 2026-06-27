import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Prescription } from '../../entities/prescription.entity';
import { PrescriptionItem } from '../../entities/prescription-item.entity';
import { Pharmacy } from '../../entities/pharmacy.entity';
import { PharmacyOrder } from '../../entities/pharmacy-order.entity';
import { PharmacyOrderStatusHistory } from '../../entities/pharmacy-order-status-history.entity';
import { PatientProfile } from '../../entities/patient-profile.entity';
import { ProviderAssignment } from '../../entities/provider-assignment.entity';
import { IntegrationsModule } from '../../integrations/integrations.module';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PhiAccessGuard } from '../../common/guards/phi-access.guard';
import { PrescriptionsService } from './prescriptions.service';
import { PrescriptionsController } from './prescriptions.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Prescription,
      PrescriptionItem,
      Pharmacy,
      PharmacyOrder,
      PharmacyOrderStatusHistory,
      PatientProfile,
      ProviderAssignment,
    ]),
    IntegrationsModule,
  ],
  controllers: [PrescriptionsController],
  providers: [PrescriptionsService, JwtAuthGuard, RolesGuard, PhiAccessGuard],
  exports: [PrescriptionsService],
})
export class PrescriptionsModule {}
