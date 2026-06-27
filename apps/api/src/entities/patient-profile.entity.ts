import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Patient } from './patient.entity';

@Entity('patient_profiles')
export class PatientProfile {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid', unique: true })
  patientId!: string;

  @Column({ type: 'text', nullable: true })
  addressLine1Encrypted!: string | null;

  @Column({ type: 'text', nullable: true })
  addressLine2Encrypted!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  city!: string | null;

  @Column({ type: 'varchar', length: 2, nullable: true })
  state!: string | null;

  @Column({ type: 'varchar', length: 10, nullable: true })
  zipCode!: string | null;

  @Column({ type: 'text', nullable: true })
  emergencyContactNameEncrypted!: string | null;

  @Column({ type: 'text', nullable: true })
  emergencyContactPhoneEncrypted!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  preferredPharmacyId!: string | null;

  @Column({ type: 'jsonb', nullable: true })
  allergies!: string[] | null;

  @Column({ type: 'jsonb', nullable: true })
  medications!: string[] | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToOne(() => Patient, (patient) => patient.profile, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patientId' })
  patient!: Patient;
}
