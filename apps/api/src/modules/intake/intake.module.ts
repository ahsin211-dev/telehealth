import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MedicalIntakeForm, IntakeAnswer } from '../../database/entities/intake.entity';
import { Patient } from '../../database/entities/patient.entity';
import { IntakeController } from './intake.controller';
import { IntakeService } from './intake.service';

@Module({
  imports: [TypeOrmModule.forFeature([MedicalIntakeForm, IntakeAnswer, Patient])],
  controllers: [IntakeController],
  providers: [IntakeService],
  exports: [IntakeService],
})
export class IntakeModule {}
