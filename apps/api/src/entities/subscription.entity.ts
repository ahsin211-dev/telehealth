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
import { SubscriptionStatus, PaymentProvider } from '@telehealth/shared';
import { Patient } from './patient.entity';
import { Payment } from './payment.entity';
import { Invoice } from './invoice.entity';

@Entity('subscriptions')
export class Subscription {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  patientId!: string;

  @Column({ type: 'enum', enum: SubscriptionStatus, default: SubscriptionStatus.TRIALING })
  status!: SubscriptionStatus;

  @Column({ type: 'enum', enum: PaymentProvider, default: PaymentProvider.STRIPE })
  paymentProvider!: PaymentProvider;

  @Column({ type: 'varchar', length: 100, nullable: true })
  externalSubscriptionId!: string | null;

  @Column({ type: 'varchar', length: 100 })
  planId!: string;

  @Column({ type: 'varchar', length: 200 })
  planName!: string;

  @Column({ type: 'int' })
  amountCents!: number;

  @Column({ type: 'varchar', length: 3, default: 'USD' })
  currency!: string;

  @Column({ type: 'varchar', length: 20, default: 'monthly' })
  billingInterval!: string;

  @Column({ type: 'timestamp', nullable: true })
  currentPeriodStart!: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  currentPeriodEnd!: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  cancelledAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => Patient, (patient) => patient.subscriptions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patientId' })
  patient!: Patient;

  @OneToMany(() => Payment, (payment) => payment.subscription)
  payments?: Payment[];

  @OneToMany(() => Invoice, (invoice) => invoice.subscription)
  invoices?: Invoice[];
}
