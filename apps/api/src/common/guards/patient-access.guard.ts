import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole } from '@telehealth/shared';
import { ProviderAssignment } from '../../database/entities/provider.entity';
import { Patient } from '../../database/entities/patient.entity';

@Injectable()
export class PatientAccessGuard implements CanActivate {
  constructor(
    @InjectRepository(ProviderAssignment)
    private assignmentRepo: Repository<ProviderAssignment>,
    @InjectRepository(Patient)
    private patientRepo: Repository<Patient>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const patientId =
      request.params.patientId || request.params.id || request.body?.patientId;

    if (!patientId) return true;

    if (user.roles.includes(UserRole.ADMIN) || user.roles.includes(UserRole.SUPPORT)) {
      return true;
    }

    if (user.roles.includes(UserRole.PATIENT)) {
      const patient = await this.patientRepo.findOne({ where: { userId: user.sub } });
      if (patient?.id === patientId) return true;
      throw new ForbiddenException('Access denied to patient record');
    }

    if (user.roles.includes(UserRole.PROVIDER)) {
      const assignment = await this.assignmentRepo.findOne({
        where: { patientId, providerId: user.providerId, status: 'active' },
      });
      if (assignment) return true;
      throw new ForbiddenException('Access denied: patient not assigned');
    }

    throw new ForbiddenException('Access denied');
  }
}
