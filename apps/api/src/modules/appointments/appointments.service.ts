import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { AppointmentStatus, AuditAction } from '@telehealth/shared';
import { Appointment } from '../../entities/appointment.entity';
import { Provider } from '../../entities/provider.entity';
import { AuditService } from '../../common/services/audit.service';
import { CreateAppointmentDto } from './dto/appointments.dto';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment) private appointmentRepo: Repository<Appointment>,
    @InjectRepository(Provider) private providerRepo: Repository<Provider>,
    private auditService: AuditService,
  ) {}

  async create(
    patientId: string,
    userId: string,
    dto: CreateAppointmentDto,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const provider = await this.providerRepo.findOne({
      where: { id: dto.providerId, isActive: true, acceptingPatients: true },
    });
    if (!provider) throw new NotFoundException('Provider not available');

    const scheduledAt = new Date(dto.scheduledAt);
    if (scheduledAt <= new Date()) {
      throw new BadRequestException('Appointment must be scheduled in the future');
    }

    const appointment = this.appointmentRepo.create({
      patientId,
      providerId: dto.providerId,
      scheduledAt,
      durationMinutes: dto.durationMinutes ?? 30,
      notes: dto.notes ?? null,
      status: AppointmentStatus.SCHEDULED,
    });
    await this.appointmentRepo.save(appointment);

    await this.auditService.log({
      userId,
      action: AuditAction.CREATE,
      resource: 'appointment',
      resourceId: appointment.id,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    });

    return appointment;
  }

  async list(
    patientId: string,
    userId: string,
    filters?: { from?: string; to?: string },
  ) {
    const where: Record<string, unknown> = { patientId };

    if (filters?.from && filters?.to) {
      where.scheduledAt = Between(new Date(filters.from), new Date(filters.to));
    } else if (filters?.from) {
      where.scheduledAt = MoreThanOrEqual(new Date(filters.from));
    } else if (filters?.to) {
      where.scheduledAt = LessThanOrEqual(new Date(filters.to));
    }

    const appointments = await this.appointmentRepo.find({
      where,
      relations: ['provider', 'provider.user'],
      order: { scheduledAt: 'ASC' },
    });

    await this.auditService.log({
      userId,
      action: AuditAction.READ,
      resource: 'appointment',
      resourceId: patientId,
    });

    return appointments.map((a) => ({
      id: a.id,
      scheduledAt: a.scheduledAt,
      durationMinutes: a.durationMinutes,
      status: a.status,
      notes: a.notes,
      meetingUrl: a.meetingUrl,
      provider: {
        id: a.provider.id,
        name: `${a.provider.user.firstName} ${a.provider.user.lastName}`,
        specialty: a.provider.specialty,
      },
    }));
  }

  async cancel(
    appointmentId: string,
    patientId: string,
    userId: string,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const appointment = await this.appointmentRepo.findOne({
      where: { id: appointmentId, patientId },
    });
    if (!appointment) throw new NotFoundException('Appointment not found');

    if (appointment.status === AppointmentStatus.CANCELLED) {
      throw new BadRequestException('Appointment already cancelled');
    }

    appointment.status = AppointmentStatus.CANCELLED;
    await this.appointmentRepo.save(appointment);

    await this.auditService.log({
      userId,
      action: AuditAction.UPDATE,
      resource: 'appointment',
      resourceId: appointmentId,
      metadata: { action: 'cancelled' },
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    });

    return { id: appointment.id, status: appointment.status };
  }

  async getProviderSchedule(
    providerId: string,
    userId: string,
    filters?: { from?: string; to?: string },
  ) {
    const where: Record<string, unknown> = { providerId };

    if (filters?.from && filters?.to) {
      where.scheduledAt = Between(new Date(filters.from), new Date(filters.to));
    } else if (filters?.from) {
      where.scheduledAt = MoreThanOrEqual(new Date(filters.from));
    } else if (filters?.to) {
      where.scheduledAt = LessThanOrEqual(new Date(filters.to));
    }

    const appointments = await this.appointmentRepo.find({
      where,
      relations: ['patient', 'patient.user'],
      order: { scheduledAt: 'ASC' },
    });

    await this.auditService.log({
      userId,
      action: AuditAction.READ,
      resource: 'provider_schedule',
      resourceId: providerId,
      phiAccessed: true,
    });

    return appointments;
  }
}
