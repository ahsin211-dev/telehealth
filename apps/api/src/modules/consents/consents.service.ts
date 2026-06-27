import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PatientStatus } from '@telehealth/shared';
import { ConsentForm, PatientConsent } from '../../database/entities/consent.entity';
import { Patient } from '../../database/entities/patient.entity';
import { SignConsentDto } from './dto';

@Injectable()
export class ConsentsService {
  constructor(
    @InjectRepository(ConsentForm) private readonly formRepo: Repository<ConsentForm>,
    @InjectRepository(PatientConsent) private readonly consentRepo: Repository<PatientConsent>,
    @InjectRepository(Patient) private readonly patientRepo: Repository<Patient>,
  ) {}

  async listActiveForms(): Promise<ConsentForm[]> {
    return this.formRepo.find({ where: { isActive: true } });
  }

  async getForm(id: string): Promise<ConsentForm> {
    const form = await this.formRepo.findOne({ where: { id } });
    if (!form) throw new NotFoundException('Consent form not found');
    return form;
  }

  async getPatientConsents(patientId: string): Promise<PatientConsent[]> {
    return this.consentRepo.find({ where: { patientId }, order: { signedAt: 'DESC' } });
  }

  async signConsent(patientId: string, dto: SignConsentDto): Promise<PatientConsent> {
    const form = await this.getForm(dto.consentFormId);

    const existing = await this.consentRepo.findOne({
      where: { patientId, consentFormId: form.id, isRevoked: false },
    });
    if (existing) {
      throw new ConflictException('Consent already signed for this form');
    }

    const consent = await this.consentRepo.save(
      this.consentRepo.create({
        patientId,
        consentFormId: form.id,
        formVersion: form.version,
        signatureData: dto.signatureData,
        ipAddress: dto.ipAddress,
        signedAt: new Date(),
      }),
    );

    const requiredForms = await this.formRepo.count({ where: { isActive: true, isRequired: true } });
    const signedRequired = await this.consentRepo
      .createQueryBuilder('c')
      .innerJoin(ConsentForm, 'f', 'f.id = c.consent_form_id AND f.is_required = true')
      .where('c.patient_id = :patientId', { patientId })
      .andWhere('c.is_revoked = false')
      .getCount();

    if (signedRequired >= requiredForms) {
      const patient = await this.patientRepo.findOne({ where: { id: patientId } });
      if (patient) {
        patient.status = PatientStatus.ACTIVE;
        patient.onboardingStep = Math.max(patient.onboardingStep, 3);
        patient.onboardingCompleted = true;
        await this.patientRepo.save(patient);
      }
    }

    return consent;
  }
}
