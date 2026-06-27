import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { AuditAction } from '@telehealth/shared';

@Entity('audit_logs')
@Index(['userId', 'createdAt'])
@Index(['resourceType', 'resourceId'])
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', nullable: true })
  userId?: string;

  @Column({ name: 'user_role', nullable: true })
  userRole?: string;

  @Column({ type: 'varchar' })
  action!: AuditAction;

  @Column({ name: 'resource_type' })
  resourceType!: string;

  @Column({ name: 'resource_id', nullable: true })
  resourceId?: string;

  @Column({ name: 'ip_address', nullable: true })
  ipAddress?: string;

  @Column({ name: 'user_agent', nullable: true })
  userAgent?: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata?: Record<string, unknown>;

  @Column({ name: 'is_phi_access', default: false })
  isPhiAccess!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}

@Entity('admin_actions')
export class AdminAction {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'admin_id' })
  adminId!: string;

  @Column()
  action!: string;

  @Column({ name: 'target_type' })
  targetType!: string;

  @Column({ name: 'target_id', nullable: true })
  targetId?: string;

  @Column({ type: 'jsonb', nullable: true })
  details?: Record<string, unknown>;

  @Column({ name: 'ip_address', nullable: true })
  ipAddress?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}

@Entity('webhook_events')
@Index(['source', 'externalId'], { unique: true })
export class WebhookEvent {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  source!: string;

  @Column({ name: 'event_type' })
  eventType!: string;

  @Column({ name: 'external_id', nullable: true })
  externalId?: string;

  @Column({ name: 'idempotency_key', unique: true, nullable: true })
  idempotencyKey?: string;

  @Column({ type: 'jsonb' })
  payload!: Record<string, unknown>;

  @Column({ default: 'received' })
  status!: string;

  @Column({ name: 'processed_at', type: 'timestamptz', nullable: true })
  processedAt?: Date;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}

@Entity('integration_logs')
export class IntegrationLog {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  integration!: string;

  @Column()
  direction!: string;

  @Column()
  operation!: string;

  @Column({ name: 'reference_id', nullable: true })
  referenceId?: string;

  @Column({ type: 'jsonb', nullable: true })
  request?: Record<string, unknown>;

  @Column({ type: 'jsonb', nullable: true })
  response?: Record<string, unknown>;

  @Column({ default: 'success' })
  status!: string;

  @Column({ name: 'duration_ms', nullable: true })
  durationMs?: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}

@Entity('background_jobs')
export class BackgroundJob {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  queue!: string;

  @Column()
  name!: string;

  @Column({ type: 'jsonb', nullable: true })
  data?: Record<string, unknown>;

  @Column({ default: 'pending' })
  status!: string;

  @Column({ name: 'attempts', default: 0 })
  attempts!: number;

  @Column({ name: 'max_attempts', default: 3 })
  maxAttempts!: number;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage?: string;

  @Column({ name: 'completed_at', type: 'timestamptz', nullable: true })
  completedAt?: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
