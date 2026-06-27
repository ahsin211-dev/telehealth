import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PatientStatus } from '@telehealth/shared';
import { Patient } from '../../database/entities/patient.entity';
import { PatientProfile } from '../../database/entities/patient-profile.entity';
import { UpdatePatientDto, UpdateOnboardingDto } from './dto';

@Injectable()
export class PatientsService {
  constructor(
    @InjectRepository(Patient) private readonly patientRepo: Repository<Patient>,
    @InjectRepository(PatientProfile) private readonly profileRepo: Repository<PatientProfile>,
  ) {}

  async findAll(page = 1, limit = 20): Promise<{ items: Patient[]; total: number }> {
    const [items, total] = await this.patientRepo.findAndCount({
      relations: ['user', 'profile'],
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });
    return { items, total };
  }

  async findOne(id: string): Promise<Patient> {
    const patient = await this.patientRepo.findOne({
      where: { id },
      relations: ['user', 'profile'],
    });
    if (!patient) throw new NotFoundException('Patient not found');
    return patient;
  }

  async findByUserId(userId: string): Promise<Patient> {
    const patient = await this.patientRepo.findOne({
      where: { userId },
      relations: ['user', 'profile'],
    });
    if (!patient) throw new NotFoundException('Patient not found');
    return patient;
  }

  async update(id: string, dto: UpdatePatientDto): Promise<Patient> {
    const patient = await this.findOne(id);
    Object.assign(patient, dto);
    return this.patientRepo.save(patient);
  }

  async getOnboardingStatus(patientId: string) {
    const patient = await this.findOne(patientId);
    return {
      status: patient.status,
      onboardingStep: patient.onboardingStep,
      onboardingCompleted: patient.onboardingCompleted,
      identityVerified: patient.identityVerified,
    };
  }

  async updateOnboardingStatus(patientId: string, dto: UpdateOnboardingDto): Promise<Patient> {
    const patient = await this.findOne(patientId);
    if (dto.onboardingStep !== undefined) patient.onboardingStep = dto.onboardingStep;
    if (dto.onboardingCompleted !== undefined) {
      patient.onboardingCompleted = dto.onboardingCompleted;
      if (dto.onboardingCompleted) {
        patient.status = PatientStatus.ACTIVE;
      }
    }
    return this.patientRepo.save(patient);
  }

  async remove(id: string): Promise<void> {
    const patient = await this.findOne(id);
    await this.patientRepo.remove(patient);
  }
}
