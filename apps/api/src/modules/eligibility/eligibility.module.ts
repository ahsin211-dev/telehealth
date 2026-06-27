import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  EligibilityQuestionnaire,
  EligibilityResult,
} from '../../database/entities/intake.entity';
import { Patient } from '../../database/entities/patient.entity';
import { EligibilityController } from './eligibility.controller';
import { EligibilityService } from './eligibility.service';

@Module({
  imports: [TypeOrmModule.forFeature([EligibilityQuestionnaire, EligibilityResult, Patient])],
  controllers: [EligibilityController],
  providers: [EligibilityService],
  exports: [EligibilityService],
})
export class EligibilityModule {}
