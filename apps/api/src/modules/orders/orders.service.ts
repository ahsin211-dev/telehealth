import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderStatus } from '@telehealth/shared';
import {
  PharmacyOrder,
  PharmacyOrderStatusHistory,
} from '../../database/entities/pharmacy.entity';
import { UpdateOrderStatusDto } from './dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(PharmacyOrder) private readonly orderRepo: Repository<PharmacyOrder>,
    @InjectRepository(PharmacyOrderStatusHistory)
    private readonly historyRepo: Repository<PharmacyOrderStatusHistory>,
  ) {}

  async findAll(patientId?: string): Promise<PharmacyOrder[]> {
    const where = patientId ? { patientId } : {};
    return this.orderRepo.find({
      where,
      relations: ['pharmacy', 'statusHistory'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<PharmacyOrder> {
    const order = await this.orderRepo.findOne({
      where: { id },
      relations: ['pharmacy', 'prescription', 'statusHistory'],
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async getStatusHistory(orderId: string): Promise<PharmacyOrderStatusHistory[]> {
    return this.historyRepo.find({
      where: { orderId },
      order: { changedAt: 'ASC' },
    });
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto): Promise<PharmacyOrder> {
    const order = await this.findOne(id);
    const previousStatus = order.status;
    order.status = dto.status;

    if (dto.trackingNumber) order.trackingNumber = dto.trackingNumber;
    if (dto.shippingCarrier) order.shippingCarrier = dto.shippingCarrier;
    if (dto.status === OrderStatus.SHIPPED) order.shippedAt = new Date();
    if (dto.status === OrderStatus.DELIVERED) order.deliveredAt = new Date();

    await this.historyRepo.save(
      this.historyRepo.create({
        orderId: id,
        status: dto.status,
        notes: dto.notes ?? `Status changed from ${previousStatus} to ${dto.status}`,
        changedAt: new Date(),
      }),
    );

    return this.orderRepo.save(order);
  }
}
