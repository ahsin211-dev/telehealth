import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { PharmacyOrder } from './pharmacy-order.entity';

@Entity('pharmacy_order_status_history')
export class PharmacyOrderStatusHistory {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  orderId!: string;

  @Column({ type: 'varchar', length: 50 })
  status!: string;

  @Column({ type: 'text', nullable: true })
  note!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  source!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => PharmacyOrder, (order) => order.statusHistory, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'orderId' })
  order!: PharmacyOrder;
}
