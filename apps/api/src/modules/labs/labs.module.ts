import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LabOrder, LabResult } from '../../database/entities/support.entity';
import { LabsController } from './labs.controller';
import { LabsService } from './labs.service';

@Module({
  imports: [TypeOrmModule.forFeature([LabOrder, LabResult])],
  controllers: [LabsController],
  providers: [LabsService],
  exports: [LabsService],
})
export class LabsModule {}
