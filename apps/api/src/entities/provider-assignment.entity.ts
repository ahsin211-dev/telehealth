import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Patient } from './patient.entity';
import { Provider } from './provider.entity';

@Entity('provider_assignments')
export class ProviderAssignment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  patientId!: string;

  @Index()
  @Column({ type: 'uuid' })
  providerId!: string;

  @Column({ type: 'varchar', length: 50, default: 'active' })
  status!: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  assignedVia!: string | null;

  @Column({ type: 'timestamp', nullable: true })
  assignedAt!: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  endedAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => Patient, (patient) => patient.assignments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patientId' })
  patient!: Patient;

  @ManyToOne(() => Provider, (provider) => provider.assignments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'providerId' })
  provider!: Provider;
}
