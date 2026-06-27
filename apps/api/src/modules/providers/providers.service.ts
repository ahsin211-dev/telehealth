import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PatientStatus } from '@telehealth/shared';
import { Provider, ProviderAssignment } from '../../database/entities/provider.entity';
import { Patient } from '../../database/entities/patient.entity';
import { AssignProviderDto, UpdateAvailabilityDto } from './dto';

@Injectable()
export class ProvidersService {
  constructor(
    @InjectRepository(Provider) private readonly providerRepo: Repository<Provider>,
    @InjectRepository(ProviderAssignment)
    private readonly assignmentRepo: Repository<ProviderAssignment>,
    @InjectRepository(Patient) private readonly patientRepo: Repository<Patient>,
  ) {}

  async findAll(): Promise<Provider[]> {
    return this.providerRepo.find({
      where: { isActive: true },
      relations: ['user', 'profile'],
    });
  }

  async findOne(id: string): Promise<Provider> {
    const provider = await this.providerRepo.findOne({
      where: { id },
      relations: ['user', 'profile'],
    });
    if (!provider) throw new NotFoundException('Provider not found');
    return provider;
  }

  async getAssignments(providerId: string): Promise<ProviderAssignment[]> {
    return this.assignmentRepo.find({
      where: { providerId, status: 'active' },
      order: { assignedAt: 'DESC' },
    });
  }

  async getQueue(providerId: string): Promise<Patient[]> {
    const assignments = await this.getAssignments(providerId);
    const patientIds = assignments.map((a) => a.patientId);
    if (!patientIds.length) return [];

    return this.patientRepo
      .createQueryBuilder('patient')
      .where('patient.id IN (:...ids)', { ids: patientIds })
      .andWhere('patient.status IN (:...statuses)', {
        statuses: [PatientStatus.ASSIGNED, PatientStatus.IN_CONSULTATION, PatientStatus.ACTIVE],
      })
      .orderBy('patient.updated_at', 'ASC')
      .getMany();
  }

  async assignProvider(dto: AssignProviderDto, assignedBy?: string): Promise<ProviderAssignment> {
    await this.findOne(dto.providerId);

    const assignment = await this.assignmentRepo.save(
      this.assignmentRepo.create({
        patientId: dto.patientId,
        providerId: dto.providerId,
        status: 'active',
        assignedAt: new Date(),
        assignedBy,
        providerNetwork: dto.providerNetwork,
      }),
    );

    const patient = await this.patientRepo.findOne({ where: { id: dto.patientId } });
    if (patient) {
      patient.status = PatientStatus.ASSIGNED;
      await this.patientRepo.save(patient);
    }

    return assignment;
  }

  async updateAvailability(providerId: string, dto: UpdateAvailabilityDto): Promise<Provider> {
    const provider = await this.findOne(providerId);
    provider.isAvailable = dto.isAvailable;
    if (dto.availability) provider.availability = dto.availability;
    return this.providerRepo.save(provider);
  }
}
