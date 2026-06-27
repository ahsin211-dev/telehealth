import { Module } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { DatabaseConfig } from './database/database.config';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { PatientAccessGuard } from './common/guards/patient-access.guard';
import { AuditInterceptor } from './common/interceptors/audit.interceptor';
import { ProviderAssignment } from './database/entities/provider.entity';
import { Patient } from './database/entities/patient.entity';
import { AuditModule } from './modules/audit/audit.module';
import { IntegrationLogModule } from './modules/integration-log/integration-log.module';
import { AuthModule } from './modules/auth/auth.module';
import { PatientsModule } from './modules/patients/patients.module';
import { IntakeModule } from './modules/intake/intake.module';
import { EligibilityModule } from './modules/eligibility/eligibility.module';
import { ConsentsModule } from './modules/consents/consents.module';
import { ProvidersModule } from './modules/providers/providers.module';
import { AppointmentsModule } from './modules/appointments/appointments.module';
import { ConsultationsModule } from './modules/consultations/consultations.module';
import { PrescriptionsModule } from './modules/prescriptions/prescriptions.module';
import { PharmaciesModule } from './modules/pharmacies/pharmacies.module';
import { OrdersModule } from './modules/orders/orders.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';
import { MessagesModule } from './modules/messages/messages.module';
import { LabsModule } from './modules/labs/labs.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AdminModule } from './modules/admin/admin.module';
import { WebhooksModule } from './modules/webhooks/webhooks.module';
import { ReportsModule } from './modules/reports/reports.module';
import { JobsModule } from './modules/jobs/jobs.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useClass: DatabaseConfig,
    }),
    TypeOrmModule.forFeature([ProviderAssignment, Patient]),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          url: config.get<string>('REDIS_URL', 'redis://localhost:6379'),
        },
      }),
    }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    AuditModule,
    IntegrationLogModule,
    AuthModule,
    PatientsModule,
    IntakeModule,
    EligibilityModule,
    ConsentsModule,
    ProvidersModule,
    AppointmentsModule,
    ConsultationsModule,
    PrescriptionsModule,
    PharmaciesModule,
    OrdersModule,
    PaymentsModule,
    SubscriptionsModule,
    MessagesModule,
    LabsModule,
    NotificationsModule,
    AdminModule,
    WebhooksModule,
    ReportsModule,
    JobsModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: PatientAccessGuard },
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
  ],
})
export class AppModule {}
