import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

@Entity('medical_intake_forms')
export class MedicalIntakeForm {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  title!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'jsonb' })
  questions!: Record<string, unknown>[];

  @Column({ default: 1 })
  version!: number;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => IntakeAnswer, (answer) => answer.form)
  answers?: IntakeAnswer[];
}

@Entity('intake_answers')
export class IntakeAnswer {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'patient_id' })
  patientId!: string;

  @Column({ name: 'form_id' })
  formId!: string;

  @Column({ name: 'question_id' })
  questionId!: string;

  @Column({ type: 'jsonb' })
  answer!: unknown;

  @Column({ name: 'submitted_at', type: 'timestamptz' })
  submittedAt!: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  form?: MedicalIntakeForm;
}

@Entity('eligibility_questionnaires')
export class EligibilityQuestionnaire {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  title!: string;

  @Column({ type: 'jsonb' })
  questions!: Record<string, unknown>[];

  @Column({ type: 'jsonb', nullable: true })
  rules?: Record<string, unknown>;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}

@Entity('eligibility_results')
export class EligibilityResult {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'patient_id' })
  patientId!: string;

  @Column({ name: 'questionnaire_id' })
  questionnaireId!: string;

  @Column({ name: 'is_eligible' })
  isEligible!: boolean;

  @Column({ type: 'jsonb', nullable: true })
  answers?: Record<string, unknown>;

  @Column({ type: 'text', nullable: true })
  reason?: string;

  @Column({ name: 'evaluated_at', type: 'timestamptz' })
  evaluatedAt!: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
