import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { EligibilityResult } from './eligibility-result.entity';

@Entity('eligibility_questionnaires')
export class EligibilityQuestionnaire {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'varchar', length: 100 })
  version!: string;

  @Column({ type: 'jsonb' })
  questions!: Record<string, unknown>[];

  @Column({ type: 'jsonb', nullable: true })
  disqualifyingRules!: Record<string, unknown>[] | null;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => EligibilityResult, (result) => result.questionnaire)
  results?: EligibilityResult[];
}
