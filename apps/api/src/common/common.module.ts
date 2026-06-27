import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLog } from '../entities/audit.entity';
import { EncryptionService } from './services/encryption.service';
import { AuditService } from './services/audit.service';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([AuditLog])],
  providers: [EncryptionService, AuditService],
  exports: [EncryptionService, AuditService],
})
export class CommonModule {}
