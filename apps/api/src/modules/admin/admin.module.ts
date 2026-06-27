import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../../database/entities/user.entity';
import { Patient } from '../../database/entities/patient.entity';
import { Provider } from '../../database/entities/provider.entity';
import { Consultation } from '../../database/entities/appointment.entity';
import { Payment } from '../../database/entities/payment.entity';
import { AdminAction } from '../../database/entities/audit.entity';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Patient, Provider, Consultation, Payment, AdminAction]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
