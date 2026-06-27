import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PatientStatus, AuditAction } from '@telehealth/shared';
import { MedicalIntakeForm } from '../../entities/medical-intake-form.entity';
import { IntakeAnswer } from '../../entities/intake-answer.entity';
import { Patient } from '../../entities/patient.entity';
import { AuditService } from '../../common/services/audit.service';
import { SubmitIntakeDto, ReviewIntakeDto } from './dto/intake.dto';

@Injectable()
export class IntakeService {
  constructor(
    @InjectRepository(MedicalIntakeForm) private formRepo: Repository<MedicalIntakeForm>,
    @InjectRepository(IntakeAnswer) private answerRepo: Repository<IntakeAnswer>,
    @InjectRepository(Patient) private patientRepo: Repository<Patient>,
    private auditService: AuditService,
  ) {}

  async getActiveForm() {
    const form = await this.formRepo.findOne({ where: { isActive: true } });
    if (!form) throw new NotFoundException('No active intake form available');
    return {
      id: form.id,
      title: form.title,
      version: form.version,
      description: form.description,
      questions: form.questions,
    };
  }

  async submitIntake(
    patientId: string,
    userId: string,
    dto: SubmitIntakeDto,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const patient = await this.patientRepo.findOne({ where: { id: patientId } });
    if (!patient) throw new NotFoundException('Patient not found');

    if (
      patient.status !== PatientStatus.INTAKE_PENDING &&
      patient.status !== PatientStatus.ONBOARDING
    ) {
      throw new BadRequestException('Patient is not in intake stage');
    }

    const form = await this.formRepo.findOne({ where: { id: dto.formId, isActive: true } });
    if (!form) throw new NotFoundException('Intake form not found');

    const existing = await this.answerRepo.findOne({
      where: { patientId, formId: dto.formId },
    });
    if (existing) {
      throw new BadRequestException('Intake already submitted for this form');
    }

    const answer = this.answerRepo.create({
      patientId,
      formId: dto.formId,
      answers: dto.answers,
      status: 'submitted',
    });
    await this.answerRepo.save(answer);

    patient.status = PatientStatus.ELIGIBILITY_PENDING;
    await this.patientRepo.save(patient);

    await this.auditService.log({
      userId,
      action: AuditAction.CREATE,
      resource: 'intake_answer',
      resourceId: answer.id,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
      phiAccessed: true,
    });

    return { id: answer.id, status: answer.status, patientStatus: patient.status };
  }

  async getPatientIntake(patientId: string, userId: string) {
    const answers = await this.answerRepo.find({
      where: { patientId },
      relations: ['form'],
      order: { createdAt: 'DESC' },
    });

    await this.auditService.log({
      userId,
      action: AuditAction.READ,
      resource: 'intake_answer',
      resourceId: patientId,
      phiAccessed: true,
    });

    return answers.map((a) => ({
      id: a.id,
      formId: a.formId,
      formTitle: a.form?.title,
      answers: a.answers,
      status: a.status,
      reviewedAt: a.reviewedAt,
      createdAt: a.createdAt,
    }));
  }

  async reviewIntake(
    intakeId: string,
    providerId: string,
    userId: string,
    dto: ReviewIntakeDto,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const answer = await this.answerRepo.findOne({
      where: { id: intakeId },
      relations: ['patient'],
    });
    if (!answer) throw new NotFoundException('Intake submission not found');

    if (answer.status !== 'submitted') {
      throw new BadRequestException('Intake has already been reviewed');
    }

    answer.status = dto.status;
    answer.reviewedAt = new Date();
    answer.reviewedBy = providerId;
    await this.answerRepo.save(answer);

    if (dto.status === 'approved' && answer.patient) {
      answer.patient.status = PatientStatus.CONSENT_PENDING;
      await this.patientRepo.save(answer.patient);
    } else if (dto.status === 'rejected' && answer.patient) {
      answer.patient.status = PatientStatus.SUSPENDED;
      await this.patientRepo.save(answer.patient);
    }

    await this.auditService.log({
      userId,
      action: AuditAction.UPDATE,
      resource: 'intake_review',
      resourceId: intakeId,
      metadata: { status: dto.status, notes: dto.notes },
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
      phiAccessed: true,
    });

    return { id: answer.id, status: answer.status };
  }
}
