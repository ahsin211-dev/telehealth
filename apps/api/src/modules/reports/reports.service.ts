import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { AuditAction, PatientStatus } from '@telehealth/shared';
import { Patient } from '../../entities/patient.entity';
import { Consultation } from '../../entities/consultation.entity';
import { Prescription } from '../../entities/prescription.entity';
import { PatientConsent } from '../../entities/patient-consent.entity';
import { AuditLog } from '../../entities/audit.entity';
import { AuditService } from '../../common/services/audit.service';
import { ReportDateRangeDto } from './dto/reports.dto';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Patient) private patientRepo: Repository<Patient>,
    @InjectRepository(Consultation) private consultationRepo: Repository<Consultation>,
    @InjectRepository(Prescription) private prescriptionRepo: Repository<Prescription>,
    @InjectRepository(PatientConsent) private consentRepo: Repository<PatientConsent>,
    @InjectRepository(AuditLog) private auditLogRepo: Repository<AuditLog>,
    private auditService: AuditService,
  ) {}

  async getDashboardStats(userId: string, dto?: ReportDateRangeDto) {
    const dateFilter = this.buildDateFilter(dto);

    const [
      totalPatients,
      activePatients,
      totalConsultations,
      completedConsultations,
      totalPrescriptions,
      approvedPrescriptions,
    ] = await Promise.all([
      this.countWithDate(this.patientRepo, dateFilter),
      this.patientRepo.count({ where: { status: PatientStatus.ACTIVE } }),
      this.countWithDate(this.consultationRepo, dateFilter),
      this.consultationRepo.count({ where: { status: 'completed' as never } }),
      this.countWithDate(this.prescriptionRepo, dateFilter),
      this.prescriptionRepo.count({ where: { status: 'approved' as never } }),
    ]);

    await this.auditService.log({
      userId,
      action: AuditAction.READ,
      resource: 'dashboard_stats',
    });

    return {
      patients: { total: totalPatients, active: activePatients },
      consultations: { total: totalConsultations, completed: completedConsultations },
      prescriptions: { total: totalPrescriptions, approved: approvedPrescriptions },
      period: dto ?? { from: null, to: null },
    };
  }

  async getComplianceReport(userId: string, dto?: ReportDateRangeDto) {
    const dateFilter = this.buildDateFilter(dto);

    const qb = this.auditLogRepo.createQueryBuilder('audit');
    if (dateFilter) {
      qb.andWhere('audit.createdAt BETWEEN :from AND :to', dateFilter);
    }

    const [phiAccessEvents, consentEvents, totalAuditEvents] = await Promise.all([
      qb.clone().andWhere('audit.phiAccessed = true').getCount(),
      this.auditLogRepo.count({
        where: {
          action: AuditAction.CONSENT_SIGNED,
          ...(dateFilter
            ? { createdAt: Between(new Date(dateFilter.from), new Date(dateFilter.to)) }
            : {}),
        },
      }),
      qb.getCount(),
    ]);

    const signedConsents = await this.consentRepo.count({
      where: { status: 'signed' as never },
    });

    await this.auditService.log({
      userId,
      action: AuditAction.READ,
      resource: 'compliance_report',
    });

    return {
      audit: {
        totalEvents: totalAuditEvents,
        phiAccessEvents,
        consentSignedEvents: consentEvents,
      },
      consents: { totalSigned: signedConsents },
      period: dto ?? { from: null, to: null },
    };
  }

  private buildDateFilter(dto?: ReportDateRangeDto): { from: string; to: string } | null {
    if (!dto?.from && !dto?.to) return null;
    return {
      from: dto.from ?? '1970-01-01',
      to: dto.to ?? new Date().toISOString(),
    };
  }

  private async countWithDate<T extends { createdAt: Date }>(
    repo: Repository<T>,
    dateFilter: { from: string; to: string } | null,
  ): Promise<number> {
    if (!dateFilter) return repo.count();
    return repo.count({
      where: {
        createdAt: Between(new Date(dateFilter.from), new Date(dateFilter.to)),
      } as never,
    });
  }
}
