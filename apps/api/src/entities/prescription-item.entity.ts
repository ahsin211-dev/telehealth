import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Prescription } from './prescription.entity';

@Entity('prescription_items')
export class PrescriptionItem {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  prescriptionId!: string;

  @Column({ type: 'varchar', length: 200 })
  medicationName!: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  ndc!: string | null;

  @Column({ type: 'varchar', length: 100 })
  dosage!: string;

  @Column({ type: 'varchar', length: 100 })
  frequency!: string;

  @Column({ type: 'int' })
  quantity!: number;

  @Column({ type: 'int', nullable: true })
  refills!: number | null;

  @Column({ type: 'text', nullable: true })
  instructions!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => Prescription, (prescription) => prescription.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'prescriptionId' })
  prescription!: Prescription;
}
