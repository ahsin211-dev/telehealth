import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PrescriptionStatus } from '@telehealth/shared';
import { Prescription, PrescriptionItem } from '../../database/entities/prescription.entity';
import { PharmacyNetwork } from '@telehealth/shared';
import { Pharmacy } from '../../database/entities/pharmacy.entity';
import { IntegrationLogService } from '../integration-log/integration-log.service';
import { PharmacyFactory } from '../../integrations/pharmacies/pharmacy.adapters';
import {
  CreatePrescriptionDto,
  ApprovePrescriptionDto,
  SubmitPrescriptionDto,
} from './dto';

@Injectable()
export class PrescriptionsService {
  constructor(
    @InjectRepository(Prescription) private readonly prescriptionRepo: Repository<Prescription>,
    @InjectRepository(PrescriptionItem) private readonly itemRepo: Repository<PrescriptionItem>,
    @InjectRepository(Pharmacy) private readonly pharmacyRepo: Repository<Pharmacy>,
    private readonly integrationLogService: IntegrationLogService,
    private readonly pharmacyFactory: PharmacyFactory,
  ) {}

  async findAll(patientId?: string, providerId?: string): Promise<Prescription[]> {
    const where: Record<string, string> = {};
    if (patientId) where.patientId = patientId;
    if (providerId) where.providerId = providerId;
    return this.prescriptionRepo.find({ where, relations: ['items'], order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Prescription> {
    const prescription = await this.prescriptionRepo.findOne({
      where: { id },
      relations: ['items'],
    });
    if (!prescription) throw new NotFoundException('Prescription not found');
    return prescription;
  }

  async create(providerId: string, dto: CreatePrescriptionDto): Promise<Prescription> {
    const prescription = await this.prescriptionRepo.save(
      this.prescriptionRepo.create({
        patientId: dto.patientId,
        providerId,
        consultationId: dto.consultationId,
        pharmacyId: dto.pharmacyId,
        notes: dto.notes,
        status: PrescriptionStatus.DRAFT,
      }),
    );

    const items = dto.items.map((item) =>
      this.itemRepo.create({ ...item, prescriptionId: prescription.id }),
    );
    await this.itemRepo.save(items);

    return this.findOne(prescription.id);
  }

  async approve(id: string, dto: ApprovePrescriptionDto): Promise<Prescription> {
    const prescription = await this.findOne(id);
    if (prescription.status !== PrescriptionStatus.DRAFT &&
        prescription.status !== PrescriptionStatus.PENDING_APPROVAL) {
      throw new BadRequestException('Prescription cannot be approved in current status');
    }

    prescription.status = dto.approved
      ? PrescriptionStatus.APPROVED
      : PrescriptionStatus.CANCELLED;
    if (dto.approved) prescription.approvedAt = new Date();
    if (dto.notes) prescription.notes = dto.notes;

    return this.prescriptionRepo.save(prescription);
  }

  async submitToPharmacy(id: string, dto: SubmitPrescriptionDto): Promise<Prescription> {
    const prescription = await this.findOne(id);
    if (prescription.status !== PrescriptionStatus.APPROVED) {
      throw new BadRequestException('Only approved prescriptions can be submitted');
    }

    const pharmacy = await this.pharmacyRepo.findOne({ where: { id: dto.pharmacyId } });
    if (!pharmacy) throw new NotFoundException('Pharmacy not found');

    const start = Date.now();
    try {
      const adapter = this.pharmacyFactory.getAdapter(pharmacy.pharmacyNetwork as PharmacyNetwork);
      const result = await adapter.submitPrescription({
        prescriptionId: prescription.id,
        patientId: prescription.patientId,
        items: (prescription.items ?? []).map((item) => ({
          medicationName: item.medicationName,
          dosage: item.dosage,
          frequency: item.frequency,
          quantity: item.quantity,
          refills: item.refills,
          instructions: item.instructions,
        })),
        shippingAddress: {
          line1: '123 Main St',
          city: 'Austin',
          state: 'TX',
          zipCode: '78701',
        },
      });

      prescription.pharmacyId = pharmacy.id;
      prescription.externalPrescriptionId = result.externalOrderId;
      prescription.status = PrescriptionStatus.SUBMITTED;
      prescription.submittedAt = new Date();

      await this.integrationLogService.log({
        integration: pharmacy.pharmacyNetwork,
        direction: 'outbound',
        operation: 'submitPrescription',
        referenceId: prescription.id,
        response: result as unknown as Record<string, unknown>,
        durationMs: Date.now() - start,
      });
    } catch (error) {
      await this.integrationLogService.log({
        integration: pharmacy.pharmacyNetwork,
        direction: 'outbound',
        operation: 'submitPrescription',
        referenceId: prescription.id,
        status: 'error',
        durationMs: Date.now() - start,
      });
      throw error;
    }

    return this.prescriptionRepo.save(prescription);
  }
}
