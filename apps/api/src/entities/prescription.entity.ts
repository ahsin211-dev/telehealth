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
import { PrescriptionStatus } from '@telehealth/shared';
import { Consultation } from './consultation.entity';
import { Provider } from './provider.entity';
import { Patient } from './patient.entity';
import { PrescriptionItem } from './prescription-item.entity';
import { PharmacyOrder } from './pharmacy-order.entity';

@Entity('prescriptions')
export class Prescription {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  patientId!: string;

  @Column({ type: 'uuid', nullable: true })
  consultationId!: string | null;

  @Column({ type: 'uuid', nullable: true })
  providerId!: string | null;

  @Column({ type: 'enum', enum: PrescriptionStatus, default: PrescriptionStatus.DRAFT })
  status!: PrescriptionStatus;

  @Column({ type: 'varchar', length: 100, nullable: true })
  externalPrescriptionId!: string | null;

  @Column({ type: 'text', nullable: true })
  rejectionReason!: string | null;

  @Column({ type: 'jsonb', nullable: true })
  statusHistory!: Array<{ status: string; timestamp: string; note?: string }> | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => Patient, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patientId' })
  patient!: Patient;

  @ManyToOne(() => Consultation, (c) => c.prescriptions, { nullable: true })
  @JoinColumn({ name: 'consultationId' })
  consultation!: Consultation | null;

  @ManyToOne(() => Provider, { nullable: true })
  @JoinColumn({ name: 'providerId' })
  provider!: Provider | null;

  @OneToMany(() => PrescriptionItem, (item) => item.prescription)
  items?: PrescriptionItem[];

  @OneToMany(() => PharmacyOrder, (order) => order.prescription)
  orders?: PharmacyOrder[];
}
