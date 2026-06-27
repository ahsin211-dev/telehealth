import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PatientStatus, AuditAction } from '@telehealth/shared';
import { EligibilityQuestionnaire } from '../../entities/eligibility-questionnaire.entity';
import { EligibilityResult } from '../../entities/eligibility-result.entity';
import { Patient } from '../../entities/patient.entity';
import { AuditService } from '../../common/services/audit.service';
import { SubmitEligibilityDto } from './dto/eligibility.dto';

interface DisqualifyingRule {
  field: string;
  operator: 'eq' | 'neq' | 'gt' | 'lt' | 'gte' | 'lte' | 'includes' | 'exists';
  value?: unknown;
  reason: string;
}

@Injectable()
export class EligibilityService {
  constructor(
    @InjectRepository(EligibilityQuestionnaire)
    private questionnaireRepo: Repository<EligibilityQuestionnaire>,
    @InjectRepository(EligibilityResult) private resultRepo: Repository<EligibilityResult>,
    @InjectRepository(Patient) private patientRepo: Repository<Patient>,
    private auditService: AuditService,
  ) {}

  async getActiveQuestionnaire() {
    const questionnaire = await this.questionnaireRepo.findOne({
      where: { isActive: true },
    });
    if (!questionnaire) throw new NotFoundException('No active eligibility questionnaire');
    return {
      id: questionnaire.id,
      title: questionnaire.title,
      version: questionnaire.version,
      questions: questionnaire.questions,
    };
  }

  async submitEligibility(
    patientId: string,
    userId: string,
    dto: SubmitEligibilityDto,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const patient = await this.patientRepo.findOne({ where: { id: patientId } });
    if (!patient) throw new NotFoundException('Patient not found');

    if (patient.status !== PatientStatus.ELIGIBILITY_PENDING) {
      throw new BadRequestException('Patient is not in eligibility stage');
    }

    const questionnaire = await this.questionnaireRepo.findOne({
      where: { id: dto.questionnaireId, isActive: true },
    });
    if (!questionnaire) throw new NotFoundException('Questionnaire not found');

    const existing = await this.resultRepo.findOne({
      where: { patientId, questionnaireId: dto.questionnaireId },
    });
    if (existing) {
      throw new BadRequestException('Eligibility already submitted');
    }

    const { isEligible, disqualifyingReasons } = this.evaluateRules(
      questionnaire.disqualifyingRules ?? [],
      dto.answers,
    );

    const result = this.resultRepo.create({
      patientId,
      questionnaireId: dto.questionnaireId,
      answers: dto.answers,
      isEligible,
      disqualifyingReasons: disqualifyingReasons.length > 0 ? disqualifyingReasons : null,
    });
    await this.resultRepo.save(result);

    patient.status = isEligible ? PatientStatus.CONSENT_PENDING : PatientStatus.SUSPENDED;
    await this.patientRepo.save(patient);

    await this.auditService.log({
      userId,
      action: AuditAction.CREATE,
      resource: 'eligibility_result',
      resourceId: result.id,
      metadata: { isEligible },
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
      phiAccessed: true,
    });

    return {
      id: result.id,
      isEligible,
      disqualifyingReasons,
      patientStatus: patient.status,
    };
  }

  async getResult(patientId: string, userId: string) {
    const [result] = await this.resultRepo.find({
      where: { patientId },
      relations: ['questionnaire'],
      order: { createdAt: 'DESC' },
      take: 1,
    });
    if (!result) throw new NotFoundException('No eligibility result found');

    await this.auditService.log({
      userId,
      action: AuditAction.READ,
      resource: 'eligibility_result',
      resourceId: result.id,
      phiAccessed: true,
    });

    return {
      id: result.id,
      isEligible: result.isEligible,
      disqualifyingReasons: result.disqualifyingReasons,
      questionnaireTitle: result.questionnaire?.title,
      createdAt: result.createdAt,
    };
  }

  private evaluateRules(
    rules: Record<string, unknown>[],
    answers: Record<string, unknown>[],
  ): { isEligible: boolean; disqualifyingReasons: string[] } {
    const answerMap = this.buildAnswerMap(answers);
    const disqualifyingReasons: string[] = [];

    for (const rawRule of rules) {
      const rule = rawRule as unknown as DisqualifyingRule;
      if (!rule.field || !rule.operator) continue;

      const answerValue = answerMap[rule.field];
      if (this.ruleMatches(rule, answerValue)) {
        disqualifyingReasons.push(rule.reason ?? `Disqualified by rule: ${rule.field}`);
      }
    }

    return { isEligible: disqualifyingReasons.length === 0, disqualifyingReasons };
  }

  private buildAnswerMap(answers: Record<string, unknown>[]): Record<string, unknown> {
    const map: Record<string, unknown> = {};
    for (const answer of answers) {
      if (typeof answer === 'object' && answer !== null) {
        const field = (answer as { field?: string; questionId?: string }).field
          ?? (answer as { field?: string; questionId?: string }).questionId;
        const value = (answer as { value?: unknown }).value ?? answer;
        if (field) map[field] = value;
      }
    }
    return map;
  }

  private ruleMatches(rule: DisqualifyingRule, answerValue: unknown): boolean {
    switch (rule.operator) {
      case 'eq':
        return answerValue === rule.value;
      case 'neq':
        return answerValue !== rule.value;
      case 'gt':
        return Number(answerValue) > Number(rule.value);
      case 'lt':
        return Number(answerValue) < Number(rule.value);
      case 'gte':
        return Number(answerValue) >= Number(rule.value);
      case 'lte':
        return Number(answerValue) <= Number(rule.value);
      case 'includes':
        if (Array.isArray(answerValue)) {
          return answerValue.includes(rule.value);
        }
        return String(answerValue).toLowerCase().includes(String(rule.value).toLowerCase());
      case 'exists':
        return answerValue === true || answerValue === 'yes' || answerValue === 'true';
      default:
        return false;
    }
  }
}
