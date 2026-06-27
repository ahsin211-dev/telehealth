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
import { ConsultationStatus } from '@telehealth/shared';
import { Patient } from './patient.entity';
import { Provider } from './provider.entity';
import { Prescription } from './prescription.entity';

@Entity('appointments')
export class Appointment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'patient_id' })
  patientId!: string;

  @ManyToOne(() => Patient, (patient) => patient.appointments)
  @JoinColumn({ name: 'patient_id' })
  patient!: Patient;

  @Column({ name: 'provider_id', nullable: true })
  providerId?: string;

  @ManyToOne(() => Provider, (provider) => provider.appointments, { nullable: true })
  @JoinColumn({ name: 'provider_id' })
  provider?: Provider;

  @Column({ name: 'scheduled_at', type: 'timestamptz' })
  scheduledAt!: Date;

  @Column({ default: 'video' })
  type!: string;

  @Column({ default: 'scheduled' })
  status!: string;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ name: 'meeting_url', nullable: true })
  meetingUrl?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}

@Entity('consultations')
export class Consultation {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'patient_id' })
  patientId!: string;

  @Column({ name: 'provider_id', nullable: true })
  providerId?: string;

  @Column({ name: 'appointment_id', nullable: true })
  appointmentId?: string;

  @Column({ type: 'varchar', default: ConsultationStatus.PENDING })
  status!: ConsultationStatus;

  @Column({ name: 'external_consultation_id', nullable: true })
  externalConsultationId?: string;

  @Column({ name: 'provider_network', nullable: true })
  providerNetwork?: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Column({ name: 'reviewed_at', type: 'timestamptz', nullable: true })
  reviewedAt?: Date;

  @Column({ name: 'completed_at', type: 'timestamptz', nullable: true })
  completedAt?: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => ClinicalNote, (note) => note.consultation)
  clinicalNotes?: ClinicalNote[];

  @OneToMany(() => Prescription, (prescription) => prescription.consultation)
  prescriptions?: Prescription[];
}

@Entity('clinical_notes')
export class ClinicalNote {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'consultation_id' })
  consultationId!: string;

  @ManyToOne(() => Consultation, (consultation) => consultation.clinicalNotes)
  @JoinColumn({ name: 'consultation_id' })
  consultation!: Consultation;

  @Column({ name: 'provider_id' })
  providerId!: string;

  @ManyToOne(() => Provider, (provider) => provider.clinicalNotes)
  @JoinColumn({ name: 'provider_id' })
  provider!: Provider;

  @Column({ type: 'text' })
  content!: string;

  @Column({ name: 'note_type', default: 'soap' })
  noteType!: string;

  @Column({ name: 'is_locked', default: false })
  isLocked!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
