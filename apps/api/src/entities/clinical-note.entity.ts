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
import { Consultation } from './consultation.entity';
import { Provider } from './provider.entity';

@Entity('clinical_notes')
export class ClinicalNote {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  consultationId!: string;

  @Column({ type: 'uuid' })
  providerId!: string;

  @Column({ type: 'text', nullable: true })
  subjective!: string | null;

  @Column({ type: 'text', nullable: true })
  objective!: string | null;

  @Column({ type: 'text', nullable: true })
  assessment!: string | null;

  @Column({ type: 'text', nullable: true })
  plan!: string | null;

  @Column({ type: 'boolean', default: false })
  isSigned!: boolean;

  @Column({ type: 'timestamp', nullable: true })
  signedAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => Consultation, (consultation) => consultation.clinicalNotes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'consultationId' })
  consultation!: Consultation;

  @ManyToOne(() => Provider)
  @JoinColumn({ name: 'providerId' })
  provider!: Provider;
}
