import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditAction } from '@telehealth/shared';
import { AuditLog } from '../../database/entities/audit.entity';

export interface AuditLogInput {
  userId?: string;
  userRole?: string;
  action: AuditAction;
  resourceType: string;
  resourceId?: string;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
  isPhiAccess?: boolean;
}

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditRepo: Repository<AuditLog>,
  ) {}

  async log(input: AuditLogInput): Promise<AuditLog> {
    const entry = this.auditRepo.create({
      userId: input.userId,
      userRole: input.userRole,
      action: input.action,
      resourceType: input.resourceType,
      resourceId: input.resourceId,
      ipAddress: input.ipAddress,
      userAgent: input.userAgent,
      metadata: input.metadata,
      isPhiAccess: input.isPhiAccess ?? false,
    });
    return this.auditRepo.save(entry);
  }

  async findLogs(options: {
    page?: number;
    limit?: number;
    userId?: string;
    resourceType?: string;
  }): Promise<{ items: AuditLog[]; total: number }> {
    const page = options.page ?? 1;
    const limit = options.limit ?? 50;
    const qb = this.auditRepo.createQueryBuilder('log').orderBy('log.createdAt', 'DESC');

    if (options.userId) {
      qb.andWhere('log.userId = :userId', { userId: options.userId });
    }
    if (options.resourceType) {
      qb.andWhere('log.resourceType = :resourceType', { resourceType: options.resourceType });
    }

    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { items, total };
  }
}
