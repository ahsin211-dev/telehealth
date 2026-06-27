import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from '../../entities/patient.entity';
import { Provider } from '../../entities/provider.entity';
import { PharmacyOrder } from '../../entities/pharmacy-order.entity';
import { WebhookEvent } from '../../entities/integration.entity';
import { AdminAction } from '../../entities/audit.entity';
import { AuditService } from '../../common/services/audit.service';
import { AdminPaginationDto } from './dto/admin.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Patient) private patientRepo: Repository<Patient>,
    @InjectRepository(Provider) private providerRepo: Repository<Provider>,
    @InjectRepository(PharmacyOrder) private orderRepo: Repository<PharmacyOrder>,
    @InjectRepository(WebhookEvent) private webhookEventRepo: Repository<WebhookEvent>,
    @InjectRepository(AdminAction) private adminActionRepo: Repository<AdminAction>,
    private auditService: AuditService,
  ) {}

  async getPatients(dto: AdminPaginationDto, adminUserId: string) {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 50;
    const qb = this.patientRepo
      .createQueryBuilder('patient')
      .leftJoinAndSelect('patient.user', 'user')
      .orderBy('patient.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (dto.status) {
      qb.andWhere('patient.status = :status', { status: dto.status });
    }

    const [data, total] = await qb.getManyAndCount();
    await this.logAdminAction(adminUserId, 'list_patients', 'patient', null);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getProviders(dto: AdminPaginationDto, adminUserId: string) {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 50;
    const [data, total] = await this.providerRepo.findAndCount({
      relations: ['user'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    await this.logAdminAction(adminUserId, 'list_providers', 'provider', null);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getOrders(dto: AdminPaginationDto, adminUserId: string) {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 50;
    const qb = this.orderRepo
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.pharmacy', 'pharmacy')
      .leftJoinAndSelect('order.prescription', 'prescription')
      .orderBy('order.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (dto.status) {
      qb.andWhere('order.status = :status', { status: dto.status });
    }

    const [data, total] = await qb.getManyAndCount();
    await this.logAdminAction(adminUserId, 'list_orders', 'pharmacy_order', null);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getAuditLogs(dto: AdminPaginationDto, adminUserId: string) {
    const result = await this.auditService.findAll({
      page: dto.page,
      limit: dto.limit,
      phiOnly: dto.phiOnly,
    });
    await this.logAdminAction(adminUserId, 'list_audit_logs', 'audit_log', null);
    return result;
  }

  async getWebhookEvents(dto: AdminPaginationDto, adminUserId: string) {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 50;
    const qb = this.webhookEventRepo
      .createQueryBuilder('event')
      .orderBy('event.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (dto.status) {
      qb.andWhere('event.status = :status', { status: dto.status });
    }

    const [data, total] = await qb.getManyAndCount();
    await this.logAdminAction(adminUserId, 'list_webhook_events', 'webhook_event', null);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getReports(adminUserId: string) {
    const [
      totalPatients,
      activePatients,
      totalProviders,
      totalOrders,
      pendingWebhooks,
      phiAccessCount,
    ] = await Promise.all([
      this.patientRepo.count(),
      this.patientRepo.count({ where: { status: 'active' as never } }),
      this.providerRepo.count({ where: { isActive: true } }),
      this.orderRepo.count(),
      this.webhookEventRepo.count({ where: { status: 'pending' } }),
      this.auditService.findAll({ phiOnly: true, limit: 1 }).then((r) => r.total),
    ]);

    await this.logAdminAction(adminUserId, 'view_reports', 'report', null);

    return {
      patients: { total: totalPatients, active: activePatients },
      providers: { total: totalProviders },
      orders: { total: totalOrders },
      webhooks: { pending: pendingWebhooks },
      compliance: { phiAccessEvents: phiAccessCount },
    };
  }

  private async logAdminAction(
    adminUserId: string,
    action: string,
    targetType: string,
    targetId: string | null,
  ) {
    await this.adminActionRepo.save(
      this.adminActionRepo.create({
        adminUserId,
        action,
        targetType,
        targetId,
      }),
    );
  }
}
