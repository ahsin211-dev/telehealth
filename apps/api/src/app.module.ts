import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { BullModule } from '@nestjs/bullmq';
import { APP_GUARD } from '@nestjs/core';
import { ALL_ENTITIES } from './entities';
import { CommonModule } from './common/common.module';
import { AuthModule } from './modules/auth/auth.module';
import { PatientsModule } from './modules/patients/patients.module';
import { IntakeModule } from './modules/intake/intake.module';
import { EligibilityModule } from './modules/eligibility/eligibility.module';
import { ConsentsModule } from './modules/consents/consents.module';
import { ProvidersModule } from './modules/providers/providers.module';
import { ConsultationsModule } from './modules/consultations/consultations.module';
import { PrescriptionsModule } from './modules/prescriptions/prescriptions.module';
import { AppointmentsModule } from './modules/appointments/appointments.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { MessagesModule } from './modules/messages/messages.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { WebhooksModule } from './modules/webhooks/webhooks.module';
import { AdminModule } from './modules/admin/admin.module';
import { ReportsModule } from './modules/reports/reports.module';
import { LabsModule } from './modules/labs/labs.module';
import { IntegrationsModule } from './integrations/integrations.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { ProviderAssignment } from './entities/provider-assignment.entity';
import { TypeOrmModule as TypeOrmFeature } from '@nestjs/typeorm';
import { PhiAccessGuard } from './common/guards/phi-access.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get<string>('DATABASE_URL'),
        entities: ALL_ENTITIES,
        synchronize: config.get('NODE_ENV') !== 'production',
        ssl: config.get('DATABASE_SSL') === 'true' ? { rejectUnauthorized: false } : false,
      }),
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: { url: config.get<string>('REDIS_URL', 'redis://localhost:6379') },
      }),
    }),
    TypeOrmFeature.forFeature([ProviderAssignment]),
    CommonModule,
    IntegrationsModule,
    AuthModule,
    PatientsModule,
    IntakeModule,
    EligibilityModule,
    ConsentsModule,
    ProvidersModule,
    ConsultationsModule,
    PrescriptionsModule,
    AppointmentsModule,
    PaymentsModule,
    MessagesModule,
    NotificationsModule,
    WebhooksModule,
    AdminModule,
    ReportsModule,
    LabsModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    PhiAccessGuard,
  ],
})
export class AppModule {}
