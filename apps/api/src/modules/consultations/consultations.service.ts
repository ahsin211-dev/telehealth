import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConsultationStatus } from '@telehealth/shared';
import { Consultation, ClinicalNote } from '../../database/entities/appointment.entity';
import {
  CreateConsultationDto,
  ReviewConsultationDto,
  ApproveConsultationDto,
} from './dto';

@Injectable()
export class ConsultationsService {
  constructor(
    @InjectRepository(Consultation) private readonly consultationRepo: Repository<Consultation>,
    @InjectRepository(ClinicalNote) private readonly noteRepo: Repository<ClinicalNote>,
  ) {}

  async findAll(patientId?: string, providerId?: string): Promise<Consultation[]> {
    const where: Record<string, string> = {};
    if (patientId) where.patientId = patientId;
    if (providerId) where.providerId = providerId;
    return this.consultationRepo.find({ where, order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Consultation> {
    const consultation = await this.consultationRepo.findOne({
      where: { id },
      relations: ['clinicalNotes'],
    });
    if (!consultation) throw new NotFoundException('Consultation not found');
    return consultation;
  }

  async create(dto: CreateConsultationDto): Promise<Consultation> {
    return this.consultationRepo.save(
      this.consultationRepo.create({
        patientId: dto.patientId,
        providerId: dto.providerId,
        appointmentId: dto.appointmentId,
        providerNetwork: dto.providerNetwork,
        status: ConsultationStatus.PENDING,
      }),
    );
  }

  async review(id: string, providerId: string, dto: ReviewConsultationDto): Promise<ClinicalNote> {
    const consultation = await this.findOne(id);
    consultation.status = ConsultationStatus.IN_REVIEW;
    consultation.reviewedAt = new Date();
    await this.consultationRepo.save(consultation);

    return this.noteRepo.save(
      this.noteRepo.create({
        consultationId: id,
        providerId,
        content: dto.content,
        noteType: dto.noteType ?? 'soap',
      }),
    );
  }

  async approveOrReject(id: string, dto: ApproveConsultationDto): Promise<Consultation> {
    const consultation = await this.findOne(id);
    consultation.status = dto.approved ? ConsultationStatus.APPROVED : ConsultationStatus.REJECTED;
    if (dto.approved) {
      consultation.completedAt = new Date();
    }
    if (dto.notes) {
      consultation.metadata = { ...consultation.metadata, reviewNotes: dto.notes };
    }
    return this.consultationRepo.save(consultation);
  }
}
