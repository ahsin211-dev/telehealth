import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole } from '@telehealth/shared';
import { PHI_ACCESS_KEY } from '../decorators';
import { AuditService } from '../services/audit.service';
import { AuditAction } from '@telehealth/shared';
import { ProviderAssignment } from '../../entities/provider-assignment.entity';

@Injectable()
export class PhiAccessGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private auditService: AuditService,
    @InjectRepository(ProviderAssignment)
    private assignmentRepo: Repository<ProviderAssignment>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const resource = this.reflector.getAllAndOverride<string>(PHI_ACCESS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!resource) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const patientId = request.params.patientId || request.body?.patientId || request.query?.patientId;

    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    let allowed = false;

    switch (user.role) {
      case UserRole.ADMIN:
      case UserRole.SUPPORT:
        allowed = true;
        break;
      case UserRole.PATIENT:
        allowed = user.patientId === patientId;
        break;
      case UserRole.PROVIDER:
        if (patientId && user.providerId) {
          const assignment = await this.assignmentRepo.findOne({
            where: { patientId, providerId: user.providerId, status: 'active' },
          });
          allowed = !!assignment;
        }
        break;
      default:
        allowed = false;
    }

    if (!allowed) {
      throw new ForbiddenException('Access to patient records denied');
    }

    await this.auditService.log({
      userId: user.sub,
      action: AuditAction.PHI_ACCESS,
      resource,
      resourceId: patientId || null,
      ipAddress: request.ip,
      userAgent: request.headers['user-agent'],
      phiAccessed: true,
    });

    return true;
  }
}
