import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaymentStatus } from '@telehealth/shared';
import { Patient } from '../../database/entities/patient.entity';
import { Payment } from '../../database/entities/payment.entity';
import { PharmacyOrder } from '../../database/entities/pharmacy.entity';
import { Consultation } from '../../database/entities/appointment.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Patient) private readonly patientRepo: Repository<Patient>,
    @InjectRepository(Payment) private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(PharmacyOrder) private readonly orderRepo: Repository<PharmacyOrder>,
    @InjectRepository(Consultation) private readonly consultationRepo: Repository<Consultation>,
  ) {}

  async getPatientReport() {
    const patients = await this.patientRepo
      .createQueryBuilder('p')
      .select('p.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('p.status')
      .getRawMany();

    return { patientsByStatus: patients };
  }

  async getRevenueReport(startDate?: string, endDate?: string) {
    const qb = this.paymentRepo
      .createQueryBuilder('payment')
      .select('SUM(payment.amount)', 'total')
      .addSelect('payment.currency', 'currency')
      .where('payment.status = :status', { status: PaymentStatus.SUCCEEDED });

    if (startDate) qb.andWhere('payment.paid_at >= :start', { start: startDate });
    if (endDate) qb.andWhere('payment.paid_at <= :end', { end: endDate });

    const revenue = await qb.groupBy('payment.currency').getRawMany();
    return { revenue };
  }

  async getOrderReport() {
    const orders = await this.orderRepo
      .createQueryBuilder('o')
      .select('o.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('o.status')
      .getRawMany();

    return { ordersByStatus: orders };
  }

  async getConsultationReport() {
    const consultations = await this.consultationRepo
      .createQueryBuilder('c')
      .select('c.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('c.status')
      .getRawMany();

    return { consultationsByStatus: consultations };
  }
}
