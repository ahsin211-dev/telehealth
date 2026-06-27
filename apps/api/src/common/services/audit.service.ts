import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditAction } from '@telehealth/shared';
import { AuditLog } from '../../entities/audit.entity';

export interface AuditLogInput {
  userId?: string | null;
  action: AuditAction;
  resource: string;
  resourceId?: string | null;
  metadata?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  phiAccessed?: boolean;
}

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditRepo: Repository<AuditLog>,
  ) {}

  async log(input: AuditLogInput): Promise<void> {
    const sanitizedMetadata = input.metadata
      ? this.sanitizeMetadata(input.metadata)
      : null;

    const entry = this.auditRepo.create({
      userId: input.userId ?? null,
      action: input.action,
      resource: input.resource,
      resourceId: input.resourceId ?? null,
      metadata: sanitizedMetadata,
      ipAddress: input.ipAddress ?? null,
      userAgent: input.userAgent ?? null,
      phiAccessed: input.phiAccessed ?? false,
    });

    await this.auditRepo.save(entry);
  }

  async findAll(options: {
    page?: number;
    limit?: number;
    userId?: string;
    resource?: string;
    phiOnly?: boolean;
  }) {
    const page = options.page ?? 1;
    const limit = options.limit ?? 50;
    const qb = this.auditRepo.createQueryBuilder('audit');

    if (options.userId) {
      qb.andWhere('audit.userId = :userId', { userId: options.userId });
    }
    if (options.resource) {
      qb.andWhere('audit.resource = :resource', { resource: options.resource });
    }
    if (options.phiOnly) {
      qb.andWhere('audit.phiAccessed = true');
    }

    qb.orderBy('audit.createdAt', 'DESC');
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  private sanitizeMetadata(metadata: Record<string, unknown>): Record<string, unknown> {
    const sensitiveKeys = ['password', 'ssn', 'dob', 'diagnosis', 'medication', 'body', 'signature'];
    const sanitized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(metadata)) {
      if (sensitiveKeys.some((sk) => key.toLowerCase().includes(sk))) {
        sanitized[key] = '[REDACTED]';
      } else {
        sanitized[key] = value;
      }
    }
    return sanitized;
  }
}
