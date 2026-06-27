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
import { User } from './user.entity';
import { ProviderAssignment } from './provider-assignment.entity';
import { Consultation } from './consultation.entity';
import { Appointment } from './appointment.entity';

@Entity('providers')
export class Provider {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'uuid' })
  userId!: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  npi!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  specialty!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  licenseState!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  licenseNumber!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  externalNetworkId!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  networkProvider!: string | null;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ type: 'boolean', default: true })
  acceptingPatients!: boolean;

  @Column({ type: 'jsonb', nullable: true })
  availability!: Record<string, unknown> | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToOne(() => User, (user) => user.provider, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @OneToMany(() => ProviderAssignment, (assignment) => assignment.provider)
  assignments?: ProviderAssignment[];

  @OneToMany(() => Consultation, (consultation) => consultation.provider)
  consultations?: Consultation[];

  @OneToMany(() => Appointment, (appointment) => appointment.provider)
  appointments?: Appointment[];
}
