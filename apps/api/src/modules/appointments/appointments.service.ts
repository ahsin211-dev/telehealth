import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment } from '../../database/entities/appointment.entity';
import { CreateAppointmentDto, UpdateAppointmentDto } from './dto';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment) private readonly appointmentRepo: Repository<Appointment>,
  ) {}

  async findAll(patientId?: string, providerId?: string): Promise<Appointment[]> {
    const where: Record<string, string> = {};
    if (patientId) where.patientId = patientId;
    if (providerId) where.providerId = providerId;
    return this.appointmentRepo.find({ where, order: { scheduledAt: 'ASC' } });
  }

  async findOne(id: string): Promise<Appointment> {
    const appointment = await this.appointmentRepo.findOne({ where: { id } });
    if (!appointment) throw new NotFoundException('Appointment not found');
    return appointment;
  }

  async create(patientId: string, dto: CreateAppointmentDto): Promise<Appointment> {
    return this.appointmentRepo.save(
      this.appointmentRepo.create({
        patientId,
        providerId: dto.providerId,
        scheduledAt: new Date(dto.scheduledAt),
        type: dto.type,
        notes: dto.notes,
        status: 'scheduled',
      }),
    );
  }

  async update(id: string, dto: UpdateAppointmentDto): Promise<Appointment> {
    const appointment = await this.findOne(id);
    if (dto.scheduledAt) appointment.scheduledAt = new Date(dto.scheduledAt);
    if (dto.status) appointment.status = dto.status;
    if (dto.notes !== undefined) appointment.notes = dto.notes;
    if (dto.meetingUrl !== undefined) appointment.meetingUrl = dto.meetingUrl;
    return this.appointmentRepo.save(appointment);
  }

  async cancel(id: string): Promise<Appointment> {
    return this.update(id, { status: 'cancelled' });
  }
}
