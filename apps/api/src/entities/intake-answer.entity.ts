import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { MedicalIntakeForm } from './medical-intake-form.entity';
import { Patient } from './patient.entity';

@Entity('intake_answers')
export class IntakeAnswer {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  patientId!: string;

  @Column({ type: 'uuid' })
  formId!: string;

  @Column({ type: 'jsonb' })
  answers!: Record<string, unknown>[];

  @Column({ type: 'varchar', length: 20, default: 'submitted' })
  status!: string;

  @Column({ type: 'timestamp', nullable: true })
  reviewedAt!: Date | null;

  @Column({ type: 'uuid', nullable: true })
  reviewedBy!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => Patient, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patientId' })
  patient!: Patient;

  @ManyToOne(() => MedicalIntakeForm, (form) => form.answers)
  @JoinColumn({ name: 'formId' })
  form!: MedicalIntakeForm;
}
