import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PatientStatus } from '@telehealth/shared';
import { MedicalIntakeForm, IntakeAnswer } from '../../database/entities/intake.entity';
import { Patient } from '../../database/entities/patient.entity';
import { SubmitIntakeDto } from './dto';

@Injectable()
export class IntakeService {
  constructor(
    @InjectRepository(MedicalIntakeForm) private readonly formRepo: Repository<MedicalIntakeForm>,
    @InjectRepository(IntakeAnswer) private readonly answerRepo: Repository<IntakeAnswer>,
    @InjectRepository(Patient) private readonly patientRepo: Repository<Patient>,
  ) {}

  async getActiveForms(): Promise<MedicalIntakeForm[]> {
    return this.formRepo.find({ where: { isActive: true }, order: { version: 'DESC' } });
  }

  async getForm(id: string): Promise<MedicalIntakeForm> {
    const form = await this.formRepo.findOne({ where: { id } });
    if (!form) throw new NotFoundException('Intake form not found');
    return form;
  }

  async getPatientAnswers(patientId: string, formId: string): Promise<IntakeAnswer[]> {
    return this.answerRepo.find({ where: { patientId, formId } });
  }

  async submitAnswers(patientId: string, dto: SubmitIntakeDto): Promise<IntakeAnswer[]> {
    const form = await this.getForm(dto.formId);
    const now = new Date();

    const answers = dto.answers.map((a) =>
      this.answerRepo.create({
        patientId,
        formId: form.id,
        questionId: a.questionId,
        answer: a.answer,
        submittedAt: now,
      }),
    );

    const saved = await this.answerRepo.save(answers);

    const patient = await this.patientRepo.findOne({ where: { id: patientId } });
    if (patient) {
      patient.status = PatientStatus.ELIGIBILITY_PENDING;
      patient.onboardingStep = Math.max(patient.onboardingStep, 1);
      await this.patientRepo.save(patient);
    }

    return saved;
  }
}
