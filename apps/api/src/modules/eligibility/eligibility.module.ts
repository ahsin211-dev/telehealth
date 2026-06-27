import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EligibilityQuestionnaire } from '../../entities/eligibility-questionnaire.entity';
import { EligibilityResult } from '../../entities/eligibility-result.entity';
import { Patient } from '../../entities/patient.entity';
import { ProviderAssignment } from '../../entities/provider-assignment.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PhiAccessGuard } from '../../common/guards/phi-access.guard';
import { EligibilityService } from './eligibility.service';
import { EligibilityController } from './eligibility.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      EligibilityQuestionnaire,
      EligibilityResult,
      Patient,
      ProviderAssignment,
    ]),
  ],
  controllers: [EligibilityController],
  providers: [EligibilityService, JwtAuthGuard, RolesGuard, PhiAccessGuard],
  exports: [EligibilityService],
})
export class EligibilityModule {}
