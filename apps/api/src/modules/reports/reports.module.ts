import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Patient } from '../../database/entities/patient.entity';
import { Payment } from '../../database/entities/payment.entity';
import { PharmacyOrder } from '../../database/entities/pharmacy.entity';
import { Consultation } from '../../database/entities/appointment.entity';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';

@Module({
  imports: [TypeOrmModule.forFeature([Patient, Payment, PharmacyOrder, Consultation])],
  controllers: [ReportsController],
  providers: [ReportsService],
  exports: [ReportsService],
})
export class ReportsModule {}
