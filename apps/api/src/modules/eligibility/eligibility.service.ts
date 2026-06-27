import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PatientStatus } from '@telehealth/shared';
import {
  EligibilityQuestionnaire,
  EligibilityResult,
} from '../../database/entities/intake.entity';
import { Patient } from '../../database/entities/patient.entity';
import { SubmitEligibilityDto } from './dto';

@Injectable()
export class EligibilityService {
  constructor(
    @InjectRepository(EligibilityQuestionnaire)
    private readonly questionnaireRepo: Repository<EligibilityQuestionnaire>,
    @InjectRepository(EligibilityResult)
    private readonly resultRepo: Repository<EligibilityResult>,
    @InjectRepository(Patient) private readonly patientRepo: Repository<Patient>,
  ) {}

  async getActiveQuestionnaire(): Promise<EligibilityQuestionnaire | null> {
    return this.questionnaireRepo.findOne({ where: { isActive: true } });
  }

  async getQuestionnaire(id: string): Promise<EligibilityQuestionnaire> {
    const questionnaire = await this.questionnaireRepo.findOne({ where: { id } });
    if (!questionnaire) throw new NotFoundException('Questionnaire not found');
    return questionnaire;
  }

  async getPatientResult(patientId: string): Promise<EligibilityResult | null> {
    return this.resultRepo.findOne({
      where: { patientId },
      order: { evaluatedAt: 'DESC' },
    });
  }

  async submit(patientId: string, dto: SubmitEligibilityDto): Promise<EligibilityResult> {
    const questionnaire = await this.getQuestionnaire(dto.questionnaireId);
    const answersMap = Object.fromEntries(dto.answers.map((a) => [a.questionId, a.answer]));
    const evaluation = this.evaluate(questionnaire, answersMap);

    const result = await this.resultRepo.save(
      this.resultRepo.create({
        patientId,
        questionnaireId: questionnaire.id,
        isEligible: evaluation.isEligible,
        answers: answersMap,
        reason: evaluation.reason,
        evaluatedAt: new Date(),
      }),
    );

    const patient = await this.patientRepo.findOne({ where: { id: patientId } });
    if (patient) {
      patient.status = evaluation.isEligible
        ? PatientStatus.CONSENT_PENDING
        : PatientStatus.SUSPENDED;
      patient.onboardingStep = Math.max(patient.onboardingStep, 2);
      await this.patientRepo.save(patient);
    }

    return result;
  }

  evaluate(
    questionnaire: EligibilityQuestionnaire,
    answers: Record<string, unknown>,
  ): { isEligible: boolean; reason?: string } {
    const rules = questionnaire.rules as Record<string, unknown> | undefined;
    if (!rules) {
      return { isEligible: true };
    }

    const disqualifying = rules.disqualifyingAnswers as Record<string, unknown[]> | undefined;
    if (disqualifying) {
      for (const [questionId, blockedValues] of Object.entries(disqualifying)) {
        if (blockedValues.includes(answers[questionId])) {
          return {
            isEligible: false,
            reason: `Answer to ${questionId} disqualifies patient`,
          };
        }
      }
    }

    const required = rules.requiredAnswers as Record<string, unknown> | undefined;
    if (required) {
      for (const [questionId, expected] of Object.entries(required)) {
        if (answers[questionId] !== expected) {
          return {
            isEligible: false,
            reason: `Required answer mismatch for ${questionId}`,
          };
        }
      }
    }

    return { isEligible: true };
  }
}
