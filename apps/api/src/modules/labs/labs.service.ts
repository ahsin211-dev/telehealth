import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LabOrder, LabResult } from '../../database/entities/support.entity';

@Injectable()
export class LabsService {
  constructor(
    @InjectRepository(LabOrder) private readonly orderRepo: Repository<LabOrder>,
    @InjectRepository(LabResult) private readonly resultRepo: Repository<LabResult>,
  ) {}

  async findOrders(patientId?: string): Promise<LabOrder[]> {
    const where = patientId ? { patientId } : {};
    return this.orderRepo.find({ where, order: { createdAt: 'DESC' } });
  }

  async findResults(patientId?: string): Promise<LabResult[]> {
    const where = patientId ? { patientId } : {};
    return this.resultRepo.find({ where, order: { resultedAt: 'DESC' } });
  }

  // Placeholder for future lab integration
  async createOrderPlaceholder(patientId: string, tests: Record<string, unknown>[]): Promise<LabOrder> {
    return this.orderRepo.save(
      this.orderRepo.create({
        patientId,
        status: 'pending',
        tests,
      }),
    );
  }
}
