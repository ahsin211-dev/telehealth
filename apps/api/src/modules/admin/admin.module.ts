import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Patient } from '../../entities/patient.entity';
import { Provider } from '../../entities/provider.entity';
import { PharmacyOrder } from '../../entities/pharmacy-order.entity';
import { WebhookEvent } from '../../entities/integration.entity';
import { AdminAction } from '../../entities/audit.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Patient,
      Provider,
      PharmacyOrder,
      WebhookEvent,
      AdminAction,
    ]),
  ],
  controllers: [AdminController],
  providers: [AdminService, JwtAuthGuard, RolesGuard],
  exports: [AdminService],
})
export class AdminModule {}
