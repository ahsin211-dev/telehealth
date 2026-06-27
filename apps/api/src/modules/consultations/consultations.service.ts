import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  ConsultationStatus,
  PrescriptionStatus,
  PatientStatus,
  AuditAction,
} from '@telehealth/shared';
import { Consultation } from '../../entities/consultation.entity';
import { ClinicalNote } from '../../entities/clinical-note.entity';
import { Prescription } from '../../entities/prescription.entity';
import { Patient } from '../../entities/patient.entity';
import { ProviderAssignment } from '../../entities/provider-assignment.entity';
import { AuditService } from '../../common/services/audit.service';
import {
  CreateConsultationDto,
  UpdateConsultationStatusDto,
  AddClinicalNoteDto,
  ApprovePrescriptionDto,
} from './dto/consultations.dto';

@Injectable()
export class ConsultationsService {
  constructor(
    @InjectRepository(Consultation) private consultationRepo: Repository<Consultation>,
    @InjectRepository(ClinicalNote) private clinicalNoteRepo: Repository<ClinicalNote>,
    @InjectRepository(Prescription) private prescriptionRepo: Repository<Prescription>,
    @InjectRepository(Patient) private patientRepo: Repository<Patient>,
    @InjectRepository(ProviderAssignment) private assignmentRepo: Repository<ProviderAssignment>,
    private auditService: AuditService,
  ) {}

  async createConsultation(
    patientId: string,
    userId: string,
    dto: CreateConsultationDto,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const patient = await this.patientRepo.findOne({ where: { id: patientId } });
    if (!patient) throw new NotFoundException('Patient not found');

    let providerId = dto.providerId ?? null;
    if (!providerId) {
      const assignment = await this.assignmentRepo.findOne({
        where: { patientId, status: 'active' },
      });
      providerId = assignment?.providerId ?? null;
    }

    const consultation = this.consultationRepo.create({
      patientId,
      providerId,
      chiefComplaint: dto.chiefComplaint ?? null,
      status: providerId ? ConsultationStatus.ASSIGNED : ConsultationStatus.PENDING,
      statusHistory: [
        {
          status: providerId ? ConsultationStatus.ASSIGNED : ConsultationStatus.PENDING,
          timestamp: new Date().toISOString(),
          note: 'Consultation created',
        },
      ],
    });
    await this.consultationRepo.save(consultation);

    patient.status = PatientStatus.IN_CONSULTATION;
    await this.patientRepo.save(patient);

    await this.auditService.log({
      userId,
      action: AuditAction.CREATE,
      resource: 'consultation',
      resourceId: consultation.id,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
      phiAccessed: true,
    });

    return consultation;
  }

  async getConsultation(consultationId: string, userId: string) {
    const consultation = await this.consultationRepo.findOne({
      where: { id: consultationId },
      relations: ['patient', 'patient.user', 'provider', 'provider.user', 'clinicalNotes', 'prescriptions', 'prescriptions.items'],
    });
    if (!consultation) throw new NotFoundException('Consultation not found');

    await this.auditService.log({
      userId,
      action: AuditAction.READ,
      resource: 'consultation',
      resourceId: consultationId,
      phiAccessed: true,
    });

    return consultation;
  }

  async updateStatus(
    consultationId: string,
    userId: string,
    dto: UpdateConsultationStatusDto,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const consultation = await this.consultationRepo.findOne({
      where: { id: consultationId },
      relations: ['patient'],
    });
    if (!consultation) throw new NotFoundException('Consultation not found');

    const history = consultation.statusHistory ?? [];
    history.push({
      status: dto.status,
      timestamp: new Date().toISOString(),
      note: dto.note,
    });

    consultation.status = dto.status;
    consultation.statusHistory = history;

    if (dto.status === ConsultationStatus.IN_PROGRESS && !consultation.startedAt) {
      consultation.startedAt = new Date();
    }
    if (
      dto.status === ConsultationStatus.COMPLETED ||
      dto.status === ConsultationStatus.APPROVED
    ) {
      consultation.completedAt = new Date();
      if (consultation.patient) {
        consultation.patient.status = PatientStatus.ACTIVE;
        await this.patientRepo.save(consultation.patient);
      }
    }

    await this.consultationRepo.save(consultation);

    await this.auditService.log({
      userId,
      action: AuditAction.UPDATE,
      resource: 'consultation',
      resourceId: consultationId,
      metadata: { status: dto.status },
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    });

    return consultation;
  }

  async addClinicalNote(
    consultationId: string,
    providerId: string,
    userId: string,
    dto: AddClinicalNoteDto,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const consultation = await this.consultationRepo.findOne({
      where: { id: consultationId, providerId },
    });
    if (!consultation) throw new NotFoundException('Consultation not found');

    const note = this.clinicalNoteRepo.create({
      consultationId,
      providerId,
      subjective: dto.subjective ?? null,
      objective: dto.objective ?? null,
      assessment: dto.assessment ?? null,
      plan: dto.plan ?? null,
    });
    await this.clinicalNoteRepo.save(note);

    await this.auditService.log({
      userId,
      action: AuditAction.CREATE,
      resource: 'clinical_note',
      resourceId: note.id,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
      phiAccessed: true,
    });

    return note;
  }

  async approvePrescription(
    consultationId: string,
    providerId: string,
    userId: string,
    dto: ApprovePrescriptionDto,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const consultation = await this.consultationRepo.findOne({
      where: { id: consultationId, providerId },
    });
    if (!consultation) throw new NotFoundException('Consultation not found');

    const prescription = await this.prescriptionRepo.findOne({
      where: { id: dto.prescriptionId, consultationId },
    });
    if (!prescription) throw new NotFoundException('Prescription not found');

    if (prescription.status !== PrescriptionStatus.PENDING_APPROVAL) {
      throw new BadRequestException('Prescription is not pending approval');
    }

    const history = prescription.statusHistory ?? [];
    history.push({
      status: PrescriptionStatus.APPROVED,
      timestamp: new Date().toISOString(),
      note: dto.notes,
    });

    prescription.status = PrescriptionStatus.APPROVED;
    prescription.statusHistory = history;
    prescription.providerId = providerId;
    await this.prescriptionRepo.save(prescription);

    await this.auditService.log({
      userId,
      action: AuditAction.UPDATE,
      resource: 'prescription',
      resourceId: prescription.id,
      metadata: { action: 'approved' },
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
      phiAccessed: true,
    });

    return prescription;
  }
}
