import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ConsentStatus } from '@telehealth/shared';
import { ConsentForm } from './consent-form.entity';
import { Patient } from './patient.entity';

@Entity('patient_consents')
export class PatientConsent {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  patientId!: string;

  @Column({ type: 'uuid' })
  consentFormId!: string;

  @Column({ type: 'enum', enum: ConsentStatus, default: ConsentStatus.PENDING })
  status!: ConsentStatus;

  @Column({ type: 'text', nullable: true })
  signatureData!: string | null;

  @Column({ type: 'varchar', length: 64, nullable: true })
  signatureHash!: string | null;

  @Column({ type: 'varchar', length: 45, nullable: true })
  ipAddress!: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  userAgent!: string | null;

  @Column({ type: 'timestamp', nullable: true })
  signedAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => Patient, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patientId' })
  patient!: Patient;

  @ManyToOne(() => ConsentForm, (form) => form.patientConsents)
  @JoinColumn({ name: 'consentFormId' })
  consentForm!: ConsentForm;
}
