import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { EligibilityQuestionnaire } from './eligibility-questionnaire.entity';
import { Patient } from './patient.entity';

@Entity('eligibility_results')
export class EligibilityResult {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  patientId!: string;

  @Column({ type: 'uuid' })
  questionnaireId!: string;

  @Column({ type: 'jsonb' })
  answers!: Record<string, unknown>[];

  @Column({ type: 'boolean' })
  isEligible!: boolean;

  @Column({ type: 'jsonb', nullable: true })
  disqualifyingReasons!: string[] | null;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => Patient, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patientId' })
  patient!: Patient;

  @ManyToOne(() => EligibilityQuestionnaire, (q) => q.results)
  @JoinColumn({ name: 'questionnaireId' })
  questionnaire!: EligibilityQuestionnaire;
}
