import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MedicalIntakeForm } from '../../entities/medical-intake-form.entity';
import { IntakeAnswer } from '../../entities/intake-answer.entity';
import { Patient } from '../../entities/patient.entity';
import { ProviderAssignment } from '../../entities/provider-assignment.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PhiAccessGuard } from '../../common/guards/phi-access.guard';
import { IntakeService } from './intake.service';
import { IntakeController } from './intake.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([MedicalIntakeForm, IntakeAnswer, Patient, ProviderAssignment]),
  ],
  controllers: [IntakeController],
  providers: [IntakeService, JwtAuthGuard, RolesGuard, PhiAccessGuard],
  exports: [IntakeService],
})
export class IntakeModule {}
