import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { SubscriptionStatus, PaymentStatus } from '@telehealth/shared';
import { Patient } from './patient.entity';

@Entity('subscriptions')
export class Subscription {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'patient_id' })
  patientId!: string;

  @ManyToOne(() => Patient, (patient) => patient.subscriptions)
  @JoinColumn({ name: 'patient_id' })
  patient!: Patient;

  @Column({ type: 'varchar', default: SubscriptionStatus.ACTIVE })
  status!: SubscriptionStatus;

  @Column()
  plan!: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount!: number;

  @Column({ default: 'USD' })
  currency!: string;

  @Column({ name: 'billing_interval', default: 'month' })
  billingInterval!: string;

  @Column({ name: 'payment_provider' })
  paymentProvider!: string;

  @Column({ name: 'external_subscription_id', nullable: true })
  externalSubscriptionId?: string;

  @Column({ name: 'current_period_start', type: 'timestamptz', nullable: true })
  currentPeriodStart?: Date;

  @Column({ name: 'current_period_end', type: 'timestamptz', nullable: true })
  currentPeriodEnd?: Date;

  @Column({ name: 'cancelled_at', type: 'timestamptz', nullable: true })
  cancelledAt?: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => Payment, (payment) => payment.subscription)
  payments?: Payment[];
}

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'patient_id' })
  patientId!: string;

  @Column({ name: 'subscription_id', nullable: true })
  subscriptionId?: string;

  @ManyToOne(() => Subscription, (subscription) => subscription.payments, { nullable: true })
  @JoinColumn({ name: 'subscription_id' })
  subscription?: Subscription;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount!: number;

  @Column({ default: 'USD' })
  currency!: string;

  @Column({ type: 'varchar', default: PaymentStatus.PENDING })
  status!: PaymentStatus;

  @Column({ name: 'payment_provider' })
  paymentProvider!: string;

  @Column({ name: 'external_payment_id', nullable: true })
  externalPaymentId?: string;

  @Column({ name: 'idempotency_key', unique: true, nullable: true })
  idempotencyKey?: string;

  @Column({ name: 'payment_method_token', nullable: true })
  paymentMethodToken?: string;

  @Column({ name: 'failure_reason', nullable: true })
  failureReason?: string;

  @Column({ name: 'paid_at', type: 'timestamptz', nullable: true })
  paidAt?: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => Invoice, (invoice) => invoice.payment)
  invoices?: Invoice[];

  @OneToMany(() => Refund, (refund) => refund.payment)
  refunds?: Refund[];
}

@Entity('invoices')
export class Invoice {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'payment_id' })
  paymentId!: string;

  @ManyToOne(() => Payment, (payment) => payment.invoices)
  @JoinColumn({ name: 'payment_id' })
  payment!: Payment;

  @Column({ name: 'patient_id' })
  patientId!: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount!: number;

  @Column({ default: 'USD' })
  currency!: string;

  @Column({ default: 'paid' })
  status!: string;

  @Column({ name: 'invoice_number', unique: true })
  invoiceNumber!: string;

  @Column({ name: 'issued_at', type: 'timestamptz' })
  issuedAt!: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}

@Entity('refunds')
export class Refund {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'payment_id' })
  paymentId!: string;

  @ManyToOne(() => Payment, (payment) => payment.refunds)
  @JoinColumn({ name: 'payment_id' })
  payment!: Payment;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount!: number;

  @Column({ default: 'USD' })
  currency!: string;

  @Column({ default: 'pending' })
  status!: string;

  @Column({ name: 'external_refund_id', nullable: true })
  externalRefundId?: string;

  @Column({ type: 'text', nullable: true })
  reason?: string;

  @Column({ name: 'processed_by', nullable: true })
  processedBy?: string;

  @Column({ name: 'processed_at', type: 'timestamptz', nullable: true })
  processedAt?: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
