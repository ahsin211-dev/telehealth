import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  PrescriptionStatus,
  PharmacyOrderStatus,
  AuditAction,
} from '@telehealth/shared';
import { Prescription } from '../../entities/prescription.entity';
import { PrescriptionItem } from '../../entities/prescription-item.entity';
import { Pharmacy } from '../../entities/pharmacy.entity';
import { PharmacyOrder } from '../../entities/pharmacy-order.entity';
import { PharmacyOrderStatusHistory } from '../../entities/pharmacy-order-status-history.entity';
import { PatientProfile } from '../../entities/patient-profile.entity';
import { AuditService } from '../../common/services/audit.service';
import { EncryptionService } from '../../common/services/encryption.service';
import { PharmacyFactory } from '../../integrations/pharmacy/pharmacy.adapters';
import { CreatePrescriptionDto, SubmitToPharmacyDto } from './dto/prescriptions.dto';

@Injectable()
export class PrescriptionsService {
  constructor(
    @InjectRepository(Prescription) private prescriptionRepo: Repository<Prescription>,
    @InjectRepository(PrescriptionItem) private itemRepo: Repository<PrescriptionItem>,
    @InjectRepository(Pharmacy) private pharmacyRepo: Repository<Pharmacy>,
    @InjectRepository(PharmacyOrder) private orderRepo: Repository<PharmacyOrder>,
    @InjectRepository(PharmacyOrderStatusHistory)
    private orderHistoryRepo: Repository<PharmacyOrderStatusHistory>,
    @InjectRepository(PatientProfile) private profileRepo: Repository<PatientProfile>,
    private pharmacyFactory: PharmacyFactory,
    private encryptionService: EncryptionService,
    private auditService: AuditService,
  ) {}

  async createPrescription(
    patientId: string,
    userId: string,
    dto: CreatePrescriptionDto,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const prescription = this.prescriptionRepo.create({
      patientId,
      consultationId: dto.consultationId ?? null,
      status: PrescriptionStatus.PENDING_APPROVAL,
      statusHistory: [
        {
          status: PrescriptionStatus.PENDING_APPROVAL,
          timestamp: new Date().toISOString(),
          note: 'Prescription created',
        },
      ],
    });
    await this.prescriptionRepo.save(prescription);

    const items = dto.items.map((item) =>
      this.itemRepo.create({ ...item, prescriptionId: prescription.id }),
    );
    await this.itemRepo.save(items);

    await this.auditService.log({
      userId,
      action: AuditAction.CREATE,
      resource: 'prescription',
      resourceId: prescription.id,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
      phiAccessed: true,
    });

    return this.prescriptionRepo.findOne({
      where: { id: prescription.id },
      relations: ['items'],
    });
  }

  async submitToPharmacy(
    prescriptionId: string,
    userId: string,
    dto: SubmitToPharmacyDto,
    clientInfo: { ipAddress?: string | null; userAgent?: string | null },
  ) {
    const prescription = await this.prescriptionRepo.findOne({
      where: { id: prescriptionId },
      relations: ['items', 'patient'],
    });
    if (!prescription) throw new NotFoundException('Prescription not found');

    if (prescription.status !== PrescriptionStatus.APPROVED) {
      throw new BadRequestException('Prescription must be approved before submission');
    }

    const pharmacy = await this.pharmacyRepo.findOne({
      where: { id: dto.pharmacyId, isActive: true },
    });
    if (!pharmacy) throw new NotFoundException('Pharmacy not found');

    const shippingAddress = dto.shippingAddress ?? (await this.buildShippingAddress(prescription.patientId));

    const adapter = this.pharmacyFactory.getAdapter(pharmacy.network);
    const result = await adapter.submitPrescription({
      prescriptionId: prescription.id,
      patientId: prescription.patientId,
      items: (prescription.items ?? []).map((item) => ({
        medicationName: item.medicationName,
        ndc: item.ndc ?? undefined,
        dosage: item.dosage,
        frequency: item.frequency,
        quantity: item.quantity,
        refills: item.refills ?? undefined,
        instructions: item.instructions ?? undefined,
      })),
      shippingAddress,
    });

    const order = this.orderRepo.create({
      prescriptionId: prescription.id,
      pharmacyId: pharmacy.id,
      status: PharmacyOrderStatus.RECEIVED,
      externalOrderId: result.externalOrderId,
    });
    await this.orderRepo.save(order);

    await this.orderHistoryRepo.save(
      this.orderHistoryRepo.create({
        orderId: order.id,
        status: PharmacyOrderStatus.RECEIVED,
        note: 'Order submitted to pharmacy',
        source: pharmacy.network,
      }),
    );

    const history = prescription.statusHistory ?? [];
    history.push({
      status: PrescriptionStatus.SUBMITTED,
      timestamp: new Date().toISOString(),
      note: `Submitted to ${pharmacy.name}`,
    });
    prescription.status = PrescriptionStatus.SUBMITTED;
    prescription.statusHistory = history;
    await this.prescriptionRepo.save(prescription);

    await this.auditService.log({
      userId,
      action: AuditAction.UPDATE,
      resource: 'prescription',
      resourceId: prescriptionId,
      metadata: { orderId: order.id, pharmacyId: pharmacy.id },
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    });

    return { prescription, order };
  }

  async getPatientPrescriptions(patientId: string, userId: string) {
    const prescriptions = await this.prescriptionRepo.find({
      where: { patientId },
      relations: ['items', 'orders', 'orders.pharmacy'],
      order: { createdAt: 'DESC' },
    });

    await this.auditService.log({
      userId,
      action: AuditAction.READ,
      resource: 'prescription',
      resourceId: patientId,
      phiAccessed: true,
    });

    return prescriptions;
  }

  async getOrderStatus(orderId: string, userId: string) {
    const order = await this.orderRepo.findOne({
      where: { id: orderId },
      relations: ['pharmacy', 'prescription', 'statusHistory'],
    });
    if (!order) throw new NotFoundException('Order not found');

    if (order.externalOrderId && order.pharmacy) {
      const adapter = this.pharmacyFactory.getAdapter(order.pharmacy.network);
      const externalStatus = await adapter.getOrderStatus(order.externalOrderId);
      if (externalStatus.status !== order.status) {
        order.status = externalStatus.status as PharmacyOrderStatus;
        if (externalStatus.trackingNumber) order.trackingNumber = externalStatus.trackingNumber;
        if (externalStatus.carrier) order.carrier = externalStatus.carrier;
        await this.orderRepo.save(order);

        await this.orderHistoryRepo.save(
          this.orderHistoryRepo.create({
            orderId: order.id,
            status: externalStatus.status,
            note: 'Status synced from pharmacy',
            source: order.pharmacy.network,
          }),
        );
      }
    }

    await this.auditService.log({
      userId,
      action: AuditAction.READ,
      resource: 'pharmacy_order',
      resourceId: orderId,
    });

    return order;
  }

  private async buildShippingAddress(patientId: string): Promise<Record<string, string>> {
    const profile = await this.profileRepo.findOne({ where: { patientId } });
    if (!profile) return {};

    return {
      line1: profile.addressLine1Encrypted
        ? this.encryptionService.decrypt(profile.addressLine1Encrypted)
        : '',
      line2: profile.addressLine2Encrypted
        ? this.encryptionService.decrypt(profile.addressLine2Encrypted)
        : '',
      city: profile.city ?? '',
      state: profile.state ?? '',
      zipCode: profile.zipCode ?? '',
    };
  }
}
