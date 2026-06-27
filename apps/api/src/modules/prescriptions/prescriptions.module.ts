import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Prescription, PrescriptionItem } from '../../database/entities/prescription.entity';
import { Pharmacy } from '../../database/entities/pharmacy.entity';
import {
  PharmacyFactory,
  EmpowerAdapter,
  TruepillAdapter,
  HallandaleAdapter,
  ApsAdapter,
  RedRockAdapter,
  CapsuleAdapter,
  AltoAdapter,
} from '../../integrations/pharmacies/pharmacy.adapters';
import { PrescriptionsController } from './prescriptions.controller';
import { PrescriptionsService } from './prescriptions.service';

@Module({
  imports: [TypeOrmModule.forFeature([Prescription, PrescriptionItem, Pharmacy])],
  controllers: [PrescriptionsController],
  providers: [
    PrescriptionsService,
    PharmacyFactory,
    EmpowerAdapter,
    TruepillAdapter,
    HallandaleAdapter,
    ApsAdapter,
    RedRockAdapter,
    CapsuleAdapter,
    AltoAdapter,
  ],
  exports: [PrescriptionsService],
})
export class PrescriptionsModule {}
