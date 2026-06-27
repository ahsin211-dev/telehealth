import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  PatientStatus,
  AuditAction,
  ProviderNetwork,
} from '@telehealth/shared';
import { Patient } from '../../entities/patient.entity';
import { PatientProfile } from '../../entities/patient-profile.entity';
import { ProviderAssignment } from '../../entities/provider-assignment.entity';
import { Provider } from '../../entities/provider.entity';
import { Consultation } from '../../entities/consultation.entity';
import { Appointment } from '../../entities/appointment.entity';
import { Prescription } from '../../entities/prescription.entity';
import { EncryptionService } from '../../common/services/encryption.service';
import { AuditService } from '../../common/services/audit.service';
import { ProviderNetworkFactory } from '../../integrations/provider-network/provider-network.adapters';
import { CompleteOnboardingDto, UpdateProfileDto } from './dto/patients.dto';

@Injectable()
export class PatientsService {
  constructor(
    @InjectRepository(Patient) private patientRepo: Repository<Patient>,
    @InjectRepository(PatientProfile) private profileRepo: Repository<PatientProfile>,
    @InjectRepository(ProviderAssignment) private assignmentRepo: Repository<ProviderAssignment>,
    @InjectRepository(Provider) private providerRepo: Repository<Provider>,
    @InjectRepository(Consultation) private consultationRepo: Repository<Consultation>,
    @InjectRepository(Appointment) private appointmentRepo: Repository<Appointment>,
    @InjectRepository(Prescription) private prescriptionRepo: Repository<Prescription>,
    private encryptionService: EncryptionService,
    private auditService: AuditService,
    private providerNetworkFactory: ProviderNetworkFactory,
  ) {}

  async getProfile(patientId: string, userId: string) {
    const patient = await this.findPatientWithProfile(patientId);
    await this.auditService.log({
      userId,
      action: AuditAction.READ,
      resource: 'patient_profile',
      resourceId: patientId,
      phiAccessed: true,
    });
    return this.formatPatientResponse(patient);
  }

  async completeOnboarding(
    patientId: string,
    userId: string,
    dto: CompleteOnboardingDto,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const patient = await this.findPatientWithProfile(patientId);

    if (patient.status !== PatientStatus.ONBOARDING && patient.status !== PatientStatus.REGISTERED) {
      throw new BadRequestException('Onboarding already completed');
    }

    let profile = patient.profile;
    if (!profile) {
      profile = this.profileRepo.create({ patientId: patient.id });
    }

    this.applyProfileFields(profile, dto);
    await this.profileRepo.save(profile);

    patient.onboardingData = dto.onboardingData ?? patient.onboardingData;
    patient.status = PatientStatus.INTAKE_PENDING;
    await this.patientRepo.save(patient);

    const network = patient.providerNetwork ?? ProviderNetwork.INTERNAL;
    const adapter = this.providerNetworkFactory.getAdapter(network);
    const external = await adapter.createPatient({
      patientId: patient.id,
      firstName: patient.user.firstName,
      lastName: patient.user.lastName,
      dateOfBirth: patient.dateOfBirth,
      email: patient.user.email,
      phone: patient.phone ?? undefined,
    });

    patient.externalProviderNetworkId = external.externalPatientId;
    patient.providerNetwork = network;
    await this.patientRepo.save(patient);

    await this.auditService.log({
      userId,
      action: AuditAction.UPDATE,
      resource: 'patient_onboarding',
      resourceId: patientId,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
      phiAccessed: true,
    });

    return { success: true, status: patient.status };
  }

  async getDashboard(patientId: string, userId: string) {
    const patient = await this.patientRepo.findOne({
      where: { id: patientId },
      relations: ['user', 'profile'],
    });
    if (!patient) throw new NotFoundException('Patient not found');

    const [upcomingAppointments, activeConsultations, recentPrescriptions, assignment] =
      await Promise.all([
        this.appointmentRepo.find({
          where: { patientId },
          order: { scheduledAt: 'ASC' },
          take: 5,
        }),
        this.consultationRepo.find({
          where: { patientId },
          order: { createdAt: 'DESC' },
          take: 5,
        }),
        this.prescriptionRepo.find({
          where: { patientId },
          order: { createdAt: 'DESC' },
          take: 5,
          relations: ['items'],
        }),
        this.assignmentRepo.findOne({
          where: { patientId, status: 'active' },
          relations: ['provider', 'provider.user'],
        }),
      ]);

    await this.auditService.log({
      userId,
      action: AuditAction.READ,
      resource: 'patient_dashboard',
      resourceId: patientId,
      phiAccessed: true,
    });

    return {
      status: patient.status,
      patient: {
        id: patient.id,
        firstName: patient.user.firstName,
        lastName: patient.user.lastName,
      },
      assignedProvider: assignment
        ? {
            id: assignment.provider.id,
            name: `${assignment.provider.user.firstName} ${assignment.provider.user.lastName}`,
            specialty: assignment.provider.specialty,
          }
        : null,
      upcomingAppointments,
      activeConsultations,
      recentPrescriptions,
    };
  }

  async updateProfile(
    patientId: string,
    userId: string,
    dto: UpdateProfileDto,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const patient = await this.findPatientWithProfile(patientId);

    if (dto.phone !== undefined) {
      patient.phone = dto.phone;
      await this.patientRepo.save(patient);
    }

    let profile = patient.profile;
    if (!profile) {
      profile = this.profileRepo.create({ patientId: patient.id });
    }

    this.applyProfileFields(profile, dto);
    await this.profileRepo.save(profile);

    await this.auditService.log({
      userId,
      action: AuditAction.UPDATE,
      resource: 'patient_profile',
      resourceId: patientId,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
      phiAccessed: true,
    });

    return this.formatPatientResponse(await this.findPatientWithProfile(patientId));
  }

  async assignProviderViaNetwork(patientId: string) {
    const patient = await this.patientRepo.findOne({
      where: { id: patientId },
      relations: ['user'],
    });
    if (!patient?.externalProviderNetworkId) {
      throw new BadRequestException('Patient not registered with provider network');
    }

    const network = patient.providerNetwork ?? ProviderNetwork.INTERNAL;
    const adapter = this.providerNetworkFactory.getAdapter(network);
    const result = await adapter.assignProvider({
      externalPatientId: patient.externalProviderNetworkId,
      state: patient.profile?.state ?? undefined,
    });

    const provider = await this.providerRepo.findOne({
      where: { externalNetworkId: result.externalProviderId },
    });

    if (provider) {
      const assignment = this.assignmentRepo.create({
        patientId,
        providerId: provider.id,
        status: 'active',
        assignedVia: network,
        assignedAt: new Date(),
      });
      await this.assignmentRepo.save(assignment);
      patient.status = PatientStatus.ASSIGNED;
      await this.patientRepo.save(patient);
    }

    return { externalProviderId: result.externalProviderId, assigned: !!provider };
  }

  private async findPatientWithProfile(patientId: string): Promise<Patient> {
    const patient = await this.patientRepo.findOne({
      where: { id: patientId },
      relations: ['user', 'profile'],
    });
    if (!patient) throw new NotFoundException('Patient not found');
    return patient;
  }

  private applyProfileFields(
    profile: PatientProfile,
    dto: CompleteOnboardingDto | UpdateProfileDto,
  ) {
    if (dto.addressLine1 !== undefined) {
      profile.addressLine1Encrypted = dto.addressLine1
        ? this.encryptionService.encrypt(dto.addressLine1)
        : null;
    }
    if (dto.addressLine2 !== undefined) {
      profile.addressLine2Encrypted = dto.addressLine2
        ? this.encryptionService.encrypt(dto.addressLine2)
        : null;
    }
    if (dto.city !== undefined) profile.city = dto.city ?? null;
    if (dto.state !== undefined) profile.state = dto.state ?? null;
    if (dto.zipCode !== undefined) profile.zipCode = dto.zipCode ?? null;
    if (dto.emergencyContactName !== undefined) {
      profile.emergencyContactNameEncrypted = dto.emergencyContactName
        ? this.encryptionService.encrypt(dto.emergencyContactName)
        : null;
    }
    if (dto.emergencyContactPhone !== undefined) {
      profile.emergencyContactPhoneEncrypted = dto.emergencyContactPhone
        ? this.encryptionService.encrypt(dto.emergencyContactPhone)
        : null;
    }
    if (dto.preferredPharmacyId !== undefined) {
      profile.preferredPharmacyId = dto.preferredPharmacyId ?? null;
    }
    if (dto.allergies !== undefined) profile.allergies = dto.allergies ?? null;
    if (dto.medications !== undefined) profile.medications = dto.medications ?? null;
  }

  private formatPatientResponse(patient: Patient) {
    const profile = patient.profile;
    return {
      id: patient.id,
      status: patient.status,
      dateOfBirth: patient.dateOfBirth,
      phone: patient.phone,
      identityVerified: patient.identityVerified,
      user: {
        email: patient.user.email,
        firstName: patient.user.firstName,
        lastName: patient.user.lastName,
      },
      profile: profile
        ? {
            city: profile.city,
            state: profile.state,
            zipCode: profile.zipCode,
            addressLine1: profile.addressLine1Encrypted
              ? this.encryptionService.decrypt(profile.addressLine1Encrypted)
              : null,
            addressLine2: profile.addressLine2Encrypted
              ? this.encryptionService.decrypt(profile.addressLine2Encrypted)
              : null,
            emergencyContactName: profile.emergencyContactNameEncrypted
              ? this.encryptionService.decrypt(profile.emergencyContactNameEncrypted)
              : null,
            emergencyContactPhone: profile.emergencyContactPhoneEncrypted
              ? this.encryptionService.decrypt(profile.emergencyContactPhoneEncrypted)
              : null,
            preferredPharmacyId: profile.preferredPharmacyId,
            allergies: profile.allergies,
            medications: profile.medications,
          }
        : null,
    };
  }
}
