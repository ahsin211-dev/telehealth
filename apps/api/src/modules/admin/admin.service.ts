import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PatientStatus, ConsultationStatus } from '@telehealth/shared';
import { User } from '../../database/entities/user.entity';
import { Patient } from '../../database/entities/patient.entity';
import { Provider } from '../../database/entities/provider.entity';
import { Consultation } from '../../database/entities/appointment.entity';
import { Payment } from '../../database/entities/payment.entity';
import { AdminAction } from '../../database/entities/audit.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Patient) private readonly patientRepo: Repository<Patient>,
    @InjectRepository(Provider) private readonly providerRepo: Repository<Provider>,
    @InjectRepository(Consultation) private readonly consultationRepo: Repository<Consultation>,
    @InjectRepository(Payment) private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(AdminAction) private readonly adminActionRepo: Repository<AdminAction>,
  ) {}

  async getDashboardStats() {
    const [
      totalPatients,
      activePatients,
      totalProviders,
      pendingConsultations,
      totalPayments,
    ] = await Promise.all([
      this.patientRepo.count(),
      this.patientRepo.count({ where: { status: PatientStatus.ACTIVE } }),
      this.providerRepo.count({ where: { isActive: true } }),
      this.consultationRepo.count({ where: { status: ConsultationStatus.PENDING } }),
      this.paymentRepo.count(),
    ]);

    return {
      totalPatients,
      activePatients,
      totalProviders,
      pendingConsultations,
      totalPayments,
    };
  }

  async listPatients(page = 1, limit = 20) {
    const [items, total] = await this.patientRepo.findAndCount({
      relations: ['user'],
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });
    return { items, total };
  }

  async listProviders() {
    return this.providerRepo.find({ relations: ['user'], where: { isActive: true } });
  }

  async deactivateUser(userId: string, adminId: string, ipAddress?: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (user) {
      user.isActive = false;
      await this.userRepo.save(user);
    }

    await this.adminActionRepo.save(
      this.adminActionRepo.create({
        adminId,
        action: 'deactivate_user',
        targetType: 'user',
        targetId: userId,
        ipAddress,
      }),
    );
  }

  async activateUser(userId: string, adminId: string, ipAddress?: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (user) {
      user.isActive = true;
      await this.userRepo.save(user);
    }

    await this.adminActionRepo.save(
      this.adminActionRepo.create({
        adminId,
        action: 'activate_user',
        targetType: 'user',
        targetId: userId,
        ipAddress,
      }),
    );
  }
}
