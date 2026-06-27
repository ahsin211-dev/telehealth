import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { PrescriptionStatus } from '@telehealth/shared';
import { Consultation } from './appointment.entity';
import { PharmacyOrder } from './pharmacy.entity';

@Entity('prescriptions')
export class Prescription {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'patient_id' })
  patientId!: string;

  @Column({ name: 'provider_id' })
  providerId!: string;

  @Column({ name: 'consultation_id', nullable: true })
  consultationId?: string;

  @ManyToOne(() => Consultation, (consultation) => consultation.prescriptions, { nullable: true })
  @JoinColumn({ name: 'consultation_id' })
  consultation?: Consultation;

  @Column({ type: 'varchar', default: PrescriptionStatus.DRAFT })
  status!: PrescriptionStatus;

  @Column({ name: 'pharmacy_id', nullable: true })
  pharmacyId?: string;

  @Column({ name: 'external_prescription_id', nullable: true })
  externalPrescriptionId?: string;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ name: 'approved_at', type: 'timestamptz', nullable: true })
  approvedAt?: Date;

  @Column({ name: 'submitted_at', type: 'timestamptz', nullable: true })
  submittedAt?: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => PrescriptionItem, (item) => item.prescription)
  items?: PrescriptionItem[];

  @OneToMany(() => PharmacyOrder, (order) => order.prescription)
  orders?: PharmacyOrder[];
}

@Entity('prescription_items')
export class PrescriptionItem {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'prescription_id' })
  prescriptionId!: string;

  @ManyToOne(() => Prescription, (prescription) => prescription.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'prescription_id' })
  prescription!: Prescription;

  @Column({ name: 'medication_name' })
  medicationName!: string;

  @Column({ nullable: true })
  dosage?: string;

  @Column({ nullable: true })
  frequency?: string;

  @Column({ nullable: true })
  quantity?: number;

  @Column({ nullable: true })
  refills?: number;

  @Column({ type: 'text', nullable: true })
  instructions?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
