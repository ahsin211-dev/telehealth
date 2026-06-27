import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IntegrationLog } from '../../database/entities/audit.entity';
import { IntegrationLogService } from './integration-log.service';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([IntegrationLog])],
  providers: [IntegrationLogService],
  exports: [IntegrationLogService],
})
export class IntegrationLogModule {}
