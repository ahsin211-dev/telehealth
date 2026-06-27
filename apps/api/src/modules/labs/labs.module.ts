import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LabOrder, LabResult } from '../../entities/lab.entity';
import { ProviderAssignment } from '../../entities/provider-assignment.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PhiAccessGuard } from '../../common/guards/phi-access.guard';
import { LabsService } from './labs.service';
import { LabsController } from './labs.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([LabOrder, LabResult, ProviderAssignment]),
  ],
  controllers: [LabsController],
  providers: [LabsService, JwtAuthGuard, RolesGuard, PhiAccessGuard],
  exports: [LabsService],
})
export class LabsModule {}
