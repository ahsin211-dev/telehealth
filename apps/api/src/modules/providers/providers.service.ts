import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ConsultationStatus, AuditAction } from '@telehealth/shared';
import { Provider } from '../../entities/provider.entity';
import { ProviderAssignment } from '../../entities/provider-assignment.entity';
import { Patient } from '../../entities/patient.entity';
import { Consultation } from '../../entities/consultation.entity';
import { IntakeAnswer } from '../../entities/intake-answer.entity';
import { EligibilityResult } from '../../entities/eligibility-result.entity';
import { Prescription } from '../../entities/prescription.entity';
import { ClinicalNote } from '../../entities/clinical-note.entity';
import { AuditService } from '../../common/services/audit.service';
import { UpdateAvailabilityDto } from './dto/providers.dto';

@Injectable()
export class ProvidersService {
  constructor(
    @InjectRepository(Provider) private providerRepo: Repository<Provider>,
    @InjectRepository(ProviderAssignment) private assignmentRepo: Repository<ProviderAssignment>,
    @InjectRepository(Patient) private patientRepo: Repository<Patient>,
    @InjectRepository(Consultation) private consultationRepo: Repository<Consultation>,
    @InjectRepository(IntakeAnswer) private intakeRepo: Repository<IntakeAnswer>,
    @InjectRepository(EligibilityResult) private eligibilityRepo: Repository<EligibilityResult>,
    @InjectRepository(Prescription) private prescriptionRepo: Repository<Prescription>,
    @InjectRepository(ClinicalNote) private clinicalNoteRepo: Repository<ClinicalNote>,
    private auditService: AuditService,
  ) {}

  async getAssignedPatients(providerId: string, userId: string) {
    const assignments = await this.assignmentRepo.find({
      where: { providerId, status: 'active' },
      relations: ['patient', 'patient.user'],
    });

    await this.auditService.log({
      userId,
      action: AuditAction.READ,
      resource: 'provider_patients',
      resourceId: providerId,
      phiAccessed: true,
    });

    return assignments.map((a) => ({
      assignmentId: a.id,
      patientId: a.patientId,
      assignedAt: a.assignedAt,
      patient: {
        id: a.patient.id,
        status: a.patient.status,
        firstName: a.patient.user.firstName,
        lastName: a.patient.user.lastName,
        dateOfBirth: a.patient.dateOfBirth,
      },
    }));
  }

  async getPatientChart(patientId: string, providerId: string, userId: string) {
    const assignment = await this.assignmentRepo.findOne({
      where: { patientId, providerId, status: 'active' },
    });
    if (!assignment) throw new NotFoundException('Patient not assigned to this provider');

    const patient = await this.patientRepo.findOne({
      where: { id: patientId },
      relations: ['user', 'profile'],
    });
    if (!patient) throw new NotFoundException('Patient not found');

    const [intake, eligibility, consultations, prescriptions] = await Promise.all([
      this.intakeRepo.find({ where: { patientId }, relations: ['form'] }),
      this.eligibilityRepo.find({ where: { patientId } }),
      this.consultationRepo.find({
        where: { patientId },
        relations: ['clinicalNotes'],
        order: { createdAt: 'DESC' },
      }),
      this.prescriptionRepo.find({
        where: { patientId },
        relations: ['items'],
        order: { createdAt: 'DESC' },
      }),
    ]);

    await this.auditService.log({
      userId,
      action: AuditAction.PHI_ACCESS,
      resource: 'patient_chart',
      resourceId: patientId,
      phiAccessed: true,
    });

    return {
      patient: {
        id: patient.id,
        status: patient.status,
        dateOfBirth: patient.dateOfBirth,
        phone: patient.phone,
        user: {
          firstName: patient.user.firstName,
          lastName: patient.user.lastName,
          email: patient.user.email,
        },
        profile: patient.profile
          ? {
              city: patient.profile.city,
              state: patient.profile.state,
              allergies: patient.profile.allergies,
              medications: patient.profile.medications,
            }
          : null,
      },
      intake,
      eligibility,
      consultations,
      prescriptions,
    };
  }

  async getConsultationQueue(providerId: string, userId: string) {
    const consultations = await this.consultationRepo.find({
      where: {
        providerId,
        status: In([
          ConsultationStatus.PENDING,
          ConsultationStatus.ASSIGNED,
          ConsultationStatus.IN_PROGRESS,
          ConsultationStatus.AWAITING_REVIEW,
        ]),
      },
      relations: ['patient', 'patient.user'],
      order: { createdAt: 'ASC' },
    });

    await this.auditService.log({
      userId,
      action: AuditAction.READ,
      resource: 'consultation_queue',
      resourceId: providerId,
    });

    return consultations.map((c) => ({
      id: c.id,
      status: c.status,
      chiefComplaint: c.chiefComplaint,
      createdAt: c.createdAt,
      patient: {
        id: c.patient.id,
        firstName: c.patient.user.firstName,
        lastName: c.patient.user.lastName,
      },
    }));
  }

  async updateAvailability(
    providerId: string,
    userId: string,
    dto: UpdateAvailabilityDto,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const provider = await this.providerRepo.findOne({ where: { id: providerId } });
    if (!provider) throw new NotFoundException('Provider not found');

    provider.availability = dto.availability;
    if (dto.acceptingPatients !== undefined) {
      provider.acceptingPatients = dto.acceptingPatients;
    }
    await this.providerRepo.save(provider);

    await this.auditService.log({
      userId,
      action: AuditAction.UPDATE,
      resource: 'provider_availability',
      resourceId: providerId,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    });

    return {
      id: provider.id,
      availability: provider.availability,
      acceptingPatients: provider.acceptingPatients,
    };
  }
}
