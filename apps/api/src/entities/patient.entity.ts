import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { PatientStatus } from '@telehealth/shared';
import { User } from './user.entity';
import { PatientProfile } from './patient-profile.entity';
import { ProviderAssignment } from './provider-assignment.entity';
import { Consultation } from './consultation.entity';
import { Subscription } from './subscription.entity';

@Entity('patients')
export class Patient {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'uuid' })
  userId!: string;

  @Column({ type: 'enum', enum: PatientStatus, default: PatientStatus.REGISTERED })
  status!: PatientStatus;

  @Column({ type: 'date' })
  dateOfBirth!: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  externalProviderNetworkId!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  providerNetwork!: string | null;

  @Column({ type: 'boolean', default: false })
  identityVerified!: boolean;

  @Column({ type: 'jsonb', nullable: true })
  onboardingData!: Record<string, unknown> | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToOne(() => User, (user) => user.patient, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @OneToOne(() => PatientProfile, (profile) => profile.patient)
  profile?: PatientProfile;

  @OneToMany(() => ProviderAssignment, (assignment) => assignment.patient)
  assignments?: ProviderAssignment[];

  @OneToMany(() => Consultation, (consultation) => consultation.patient)
  consultations?: Consultation[];

  @OneToMany(() => Subscription, (subscription) => subscription.patient)
  subscriptions?: Subscription[];
}
