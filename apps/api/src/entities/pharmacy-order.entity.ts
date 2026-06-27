import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { PharmacyOrderStatus } from '@telehealth/shared';
import { Prescription } from './prescription.entity';
import { Pharmacy } from './pharmacy.entity';
import { PharmacyOrderStatusHistory } from './pharmacy-order-status-history.entity';

@Entity('pharmacy_orders')
export class PharmacyOrder {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  prescriptionId!: string;

  @Column({ type: 'uuid' })
  pharmacyId!: string;

  @Column({ type: 'enum', enum: PharmacyOrderStatus, default: PharmacyOrderStatus.RECEIVED })
  status!: PharmacyOrderStatus;

  @Column({ type: 'varchar', length: 100, nullable: true })
  externalOrderId!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  trackingNumber!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  carrier!: string | null;

  @Column({ type: 'timestamp', nullable: true })
  shippedAt!: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  deliveredAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => Prescription, (prescription) => prescription.orders, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'prescriptionId' })
  prescription!: Prescription;

  @ManyToOne(() => Pharmacy, (pharmacy) => pharmacy.orders)
  @JoinColumn({ name: 'pharmacyId' })
  pharmacy!: Pharmacy;

  @OneToMany(() => PharmacyOrderStatusHistory, (history) => history.order)
  statusHistory?: PharmacyOrderStatusHistory[];
}
