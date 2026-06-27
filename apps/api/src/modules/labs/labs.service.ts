import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditAction } from '@telehealth/shared';
import { LabOrder, LabResult } from '../../entities/lab.entity';
import { AuditService } from '../../common/services/audit.service';
import { CreateLabOrderDto } from './dto/labs.dto';

@Injectable()
export class LabsService {
  constructor(
    @InjectRepository(LabOrder) private labOrderRepo: Repository<LabOrder>,
    @InjectRepository(LabResult) private labResultRepo: Repository<LabResult>,
    private auditService: AuditService,
  ) {}

  async createLabOrder(
    patientId: string,
    userId: string,
    dto: CreateLabOrderDto,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const order = this.labOrderRepo.create({
      patientId,
      tests: dto.tests,
      status: 'pending',
      externalOrderId: `lab_order_${Date.now()}`,
    });
    await this.labOrderRepo.save(order);

    await this.auditService.log({
      userId,
      action: AuditAction.CREATE,
      resource: 'lab_order',
      resourceId: order.id,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
      phiAccessed: true,
    });

    return order;
  }

  async getLabResults(patientId: string, userId: string) {
    const [orders, results] = await Promise.all([
      this.labOrderRepo.find({
        where: { patientId },
        order: { createdAt: 'DESC' },
      }),
      this.labResultRepo.find({
        where: { patientId },
        order: { createdAt: 'DESC' },
      }),
    ]);

    if (orders.length === 0 && results.length === 0) {
      throw new NotFoundException('No lab data found for patient');
    }

    await this.auditService.log({
      userId,
      action: AuditAction.READ,
      resource: 'lab_results',
      resourceId: patientId,
      phiAccessed: true,
    });

    return { orders, results };
  }
}
