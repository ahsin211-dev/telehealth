import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, tap } from 'rxjs';
import { AuditAction } from '@telehealth/shared';
import { PHI_ACCESS_KEY } from '../decorators';
import { AuditService } from '../../modules/audit/audit.service';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private reflector: Reflector,
    private auditService: AuditService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const phiMeta = this.reflector.get<{ resourceType: string }>(
      PHI_ACCESS_KEY,
      context.getHandler(),
    );

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const method = request.method;

    let action = AuditAction.READ;
    if (method === 'POST') action = AuditAction.CREATE;
    else if (method === 'PUT' || method === 'PATCH') action = AuditAction.UPDATE;
    else if (method === 'DELETE') action = AuditAction.DELETE;

    return next.handle().pipe(
      tap(async () => {
        if (user && (phiMeta || method === 'GET')) {
          await this.auditService.log({
            userId: user.sub,
            userRole: user.roles?.[0],
            action: phiMeta ? AuditAction.PHI_ACCESS : action,
            resourceType: phiMeta?.resourceType || request.route?.path || 'unknown',
            resourceId: request.params?.id,
            ipAddress: request.ip,
            userAgent: request.headers['user-agent'],
            isPhiAccess: !!phiMeta,
          });
        }
      }),
    );
  }
}
