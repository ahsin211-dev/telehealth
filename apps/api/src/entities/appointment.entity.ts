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
import { AppointmentStatus } from '@telehealth/shared';
import { Patient } from './patient.entity';
import { Provider } from './provider.entity';

@Entity('appointments')
export class Appointment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  patientId!: string;

  @Index()
  @Column({ type: 'uuid' })
  providerId!: string;

  @Column({ type: 'timestamp' })
  scheduledAt!: Date;

  @Column({ type: 'int', default: 30 })
  durationMinutes!: number;

  @Column({ type: 'enum', enum: AppointmentStatus, default: AppointmentStatus.SCHEDULED })
  status!: AppointmentStatus;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  meetingUrl!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => Patient, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patientId' })
  patient!: Patient;

  @ManyToOne(() => Provider, (provider) => provider.appointments)
  @JoinColumn({ name: 'providerId' })
  provider!: Provider;
}
