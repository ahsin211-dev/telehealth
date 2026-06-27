import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { ConsultationStatus } from '@telehealth/shared';
import { Patient } from './patient.entity';
import { Provider } from './provider.entity';
import { ClinicalNote } from './clinical-note.entity';
import { Prescription } from './prescription.entity';

@Entity('consultations')
export class Consultation {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  patientId!: string;

  @Column({ type: 'uuid', nullable: true })
  providerId!: string | null;

  @Column({ type: 'enum', enum: ConsultationStatus, default: ConsultationStatus.PENDING })
  status!: ConsultationStatus;

  @Column({ type: 'varchar', length: 100, nullable: true })
  externalConsultationId!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  providerNetwork!: string | null;

  @Column({ type: 'text', nullable: true })
  chiefComplaint!: string | null;

  @Column({ type: 'jsonb', nullable: true })
  statusHistory!: Array<{ status: string; timestamp: string; note?: string }> | null;

  @Column({ type: 'timestamp', nullable: true })
  startedAt!: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  completedAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => Patient, (patient) => patient.consultations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patientId' })
  patient!: Patient;

  @ManyToOne(() => Provider, (provider) => provider.consultations, { nullable: true })
  @JoinColumn({ name: 'providerId' })
  provider!: Provider | null;

  @OneToMany(() => ClinicalNote, (note) => note.consultation)
  clinicalNotes?: ClinicalNote[];

  @OneToMany(() => Prescription, (prescription) => prescription.consultation)
  prescriptions?: Prescription[];
}
