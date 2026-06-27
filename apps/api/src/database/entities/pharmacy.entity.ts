import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { OrderStatus } from '@telehealth/shared';
import { Prescription } from './prescription.entity';

@Entity('pharmacies')
export class Pharmacy {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({ name: 'pharmacy_network' })
  pharmacyNetwork!: string;

  @Column({ name: 'external_pharmacy_id', nullable: true })
  externalPharmacyId?: string;

  @Column({ nullable: true })
  address?: string;

  @Column({ nullable: true })
  phone?: string;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;

  @Column({ type: 'jsonb', nullable: true })
  config?: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => PharmacyOrder, (order) => order.pharmacy)
  orders?: PharmacyOrder[];
}

@Entity('pharmacy_orders')
export class PharmacyOrder {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'prescription_id' })
  prescriptionId!: string;

  @ManyToOne(() => Prescription, (prescription) => prescription.orders)
  @JoinColumn({ name: 'prescription_id' })
  prescription!: Prescription;

  @Column({ name: 'pharmacy_id' })
  pharmacyId!: string;

  @ManyToOne(() => Pharmacy, (pharmacy) => pharmacy.orders)
  @JoinColumn({ name: 'pharmacy_id' })
  pharmacy!: Pharmacy;

  @Column({ name: 'patient_id' })
  patientId!: string;

  @Column({ type: 'varchar', default: OrderStatus.PENDING })
  status!: OrderStatus;

  @Column({ name: 'external_order_id', nullable: true })
  externalOrderId?: string;

  @Column({ name: 'tracking_number', nullable: true })
  trackingNumber?: string;

  @Column({ name: 'shipping_carrier', nullable: true })
  shippingCarrier?: string;

  @Column({ name: 'shipped_at', type: 'timestamptz', nullable: true })
  shippedAt?: Date;

  @Column({ name: 'delivered_at', type: 'timestamptz', nullable: true })
  deliveredAt?: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => PharmacyOrderStatusHistory, (history) => history.order)
  statusHistory?: PharmacyOrderStatusHistory[];
}

@Entity('pharmacy_order_status_history')
export class PharmacyOrderStatusHistory {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'order_id' })
  orderId!: string;

  @ManyToOne(() => PharmacyOrder, (order) => order.statusHistory, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order!: PharmacyOrder;

  @Column()
  status!: string;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ name: 'changed_at', type: 'timestamptz' })
  changedAt!: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
