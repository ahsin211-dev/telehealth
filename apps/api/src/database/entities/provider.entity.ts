import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from './user.entity';
import { Patient } from './patient.entity';
import { ProviderProfile } from './provider-profile.entity';
import { Appointment, ClinicalNote } from './appointment.entity';

@Entity('providers')
export class Provider {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', unique: true })
  userId!: string;

  @OneToOne(() => User, (user) => user.provider, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ name: 'npi_number', nullable: true })
  npiNumber?: string;

  @Column({ nullable: true })
  specialty?: string;

  @Column({ name: 'license_number', nullable: true })
  licenseNumber?: string;

  @Column({ name: 'license_state', nullable: true })
  licenseState?: string;

  @Column({ name: 'provider_network', nullable: true })
  providerNetwork?: string;

  @Column({ name: 'external_provider_id', nullable: true })
  externalProviderId?: string;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;

  @Column({ name: 'is_available', default: true })
  isAvailable!: boolean;

  @Column({ type: 'jsonb', nullable: true })
  availability?: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @OneToOne(() => ProviderProfile, (profile) => profile.provider)
  profile?: ProviderProfile;

  @OneToMany(() => ProviderAssignment, (assignment) => assignment.provider)
  assignments?: ProviderAssignment[];

  @OneToMany(() => Appointment, (appointment) => appointment.provider)
  appointments?: Appointment[];

  @OneToMany(() => ClinicalNote, (note) => note.provider)
  clinicalNotes?: ClinicalNote[];
}

@Entity('provider_assignments')
export class ProviderAssignment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'patient_id' })
  patientId!: string;

  @Column({ name: 'provider_id' })
  providerId!: string;

  patient?: Patient;
  provider?: Provider;

  @Column({ default: 'active' })
  status!: string;

  @Column({ name: 'assigned_at', type: 'timestamptz' })
  assignedAt!: Date;

  @Column({ name: 'assigned_by', nullable: true })
  assignedBy?: string;

  @Column({ name: 'provider_network', nullable: true })
  providerNetwork?: string;

  @Column({ name: 'external_assignment_id', nullable: true })
  externalAssignmentId?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
