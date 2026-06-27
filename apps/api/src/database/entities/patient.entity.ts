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
import { PatientStatus } from '@telehealth/shared';
import { User } from './user.entity';
import { PatientProfile } from './patient-profile.entity';
import { PatientConsent } from './consent.entity';
import { ProviderAssignment } from './provider.entity';
import { Appointment } from './appointment.entity';
import { Subscription } from './payment.entity';

@Entity('patients')
export class Patient {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', unique: true })
  userId!: string;

  @OneToOne(() => User, (user) => user.patient, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ name: 'date_of_birth', type: 'date' })
  dateOfBirth!: string;

  @Column({ type: 'varchar', default: PatientStatus.REGISTERED })
  status!: PatientStatus;

  @Column({ name: 'onboarding_step', default: 0 })
  onboardingStep!: number;

  @Column({ name: 'onboarding_completed', default: false })
  onboardingCompleted!: boolean;

  @Column({ name: 'identity_verified', default: false })
  identityVerified!: boolean;

  @Column({ name: 'external_patient_id', nullable: true })
  externalPatientId?: string;

  @Column({ name: 'provider_network', nullable: true })
  providerNetwork?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @OneToOne(() => PatientProfile, (profile) => profile.patient)
  profile?: PatientProfile;

  @OneToMany(() => PatientConsent, (consent) => consent.patient)
  consents?: PatientConsent[];

  @OneToMany(() => ProviderAssignment, (assignment) => assignment.patient)
  assignments?: ProviderAssignment[];

  @OneToMany(() => Appointment, (appointment) => appointment.patient)
  appointments?: Appointment[];

  @OneToMany(() => Subscription, (subscription) => subscription.patient)
  subscriptions?: Subscription[];
}
