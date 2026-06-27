import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, Not } from 'typeorm';
import { PatientStatus, ConsentStatus, AuditAction } from '@telehealth/shared';
import { ConsentForm } from '../../entities/consent-form.entity';
import { PatientConsent } from '../../entities/patient-consent.entity';
import { Patient } from '../../entities/patient.entity';
import { EncryptionService } from '../../common/services/encryption.service';
import { AuditService } from '../../common/services/audit.service';
import { SignConsentDto } from './dto/consents.dto';

@Injectable()
export class ConsentsService {
  constructor(
    @InjectRepository(ConsentForm) private consentFormRepo: Repository<ConsentForm>,
    @InjectRepository(PatientConsent) private patientConsentRepo: Repository<PatientConsent>,
    @InjectRepository(Patient) private patientRepo: Repository<Patient>,
    private encryptionService: EncryptionService,
    private auditService: AuditService,
  ) {}

  async getRequiredConsents(patientId: string) {
    const signedConsents = await this.patientConsentRepo.find({
      where: { patientId, status: ConsentStatus.SIGNED },
      select: ['consentFormId'],
    });
    const signedFormIds = signedConsents.map((c) => c.consentFormId);

    const requiredForms = await this.consentFormRepo.find({
      where: {
        isActive: true,
        isRequired: true,
        ...(signedFormIds.length > 0 ? { id: Not(In(signedFormIds)) } : {}),
      },
    });

    return requiredForms.map((form) => ({
      id: form.id,
      title: form.title,
      version: form.version,
      type: form.type,
      content: form.content,
    }));
  }

  async signConsent(
    patientId: string,
    userId: string,
    dto: SignConsentDto,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const form = await this.consentFormRepo.findOne({
      where: { id: dto.consentFormId, isActive: true },
    });
    if (!form) throw new NotFoundException('Consent form not found');

    const existing = await this.patientConsentRepo.findOne({
      where: { patientId, consentFormId: dto.consentFormId },
    });

    if (existing?.status === ConsentStatus.SIGNED) {
      throw new ConflictException('Consent already signed and cannot be modified');
    }

    const signatureHash = this.encryptionService.hash(
      `${patientId}:${dto.consentFormId}:${dto.signatureData}:${Date.now()}`,
    );

    let consent: PatientConsent;
    if (existing) {
      consent = existing;
    } else {
      consent = this.patientConsentRepo.create({
        patientId,
        consentFormId: dto.consentFormId,
      });
    }

    consent.status = ConsentStatus.SIGNED;
    consent.signatureData = dto.signatureData;
    consent.signatureHash = signatureHash;
    consent.signedAt = new Date();
    consent.ipAddress = clientInfo.ipAddress ?? null;
    consent.userAgent = clientInfo.userAgent ?? null;
    await this.patientConsentRepo.save(consent);

    await this.checkAndActivatePatient(patientId);

    await this.auditService.log({
      userId,
      action: AuditAction.CONSENT_SIGNED,
      resource: 'patient_consent',
      resourceId: consent.id,
      metadata: { consentFormId: dto.consentFormId, signatureHash },
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    });

    return {
      id: consent.id,
      status: consent.status,
      signedAt: consent.signedAt,
      signatureHash: consent.signatureHash,
    };
  }

  async getPatientConsents(patientId: string, userId: string) {
    const consents = await this.patientConsentRepo.find({
      where: { patientId },
      relations: ['consentForm'],
      order: { createdAt: 'DESC' },
    });

    await this.auditService.log({
      userId,
      action: AuditAction.READ,
      resource: 'patient_consent',
      resourceId: patientId,
    });

    return consents.map((c) => ({
      id: c.id,
      consentFormId: c.consentFormId,
      title: c.consentForm?.title,
      type: c.consentForm?.type,
      status: c.status,
      signedAt: c.signedAt,
      signatureHash: c.signatureHash,
      createdAt: c.createdAt,
    }));
  }

  private async checkAndActivatePatient(patientId: string) {
    const requiredForms = await this.consentFormRepo.find({
      where: { isActive: true, isRequired: true },
    });
    const signedConsents = await this.patientConsentRepo.find({
      where: { patientId, status: ConsentStatus.SIGNED },
    });
    const signedFormIds = new Set(signedConsents.map((c) => c.consentFormId));
    const allSigned = requiredForms.every((f) => signedFormIds.has(f.id));

    if (allSigned) {
      const patient = await this.patientRepo.findOne({ where: { id: patientId } });
      if (patient && patient.status === PatientStatus.CONSENT_PENDING) {
        patient.status = PatientStatus.ACTIVE;
        await this.patientRepo.save(patient);
      }
    }
  }
}
