export enum UserRole {
  PATIENT = 'patient',
  PROVIDER = 'provider',
  ADMIN = 'admin',
  SUPPORT = 'support',
}

export enum PatientStatus {
  REGISTERED = 'registered',
  ONBOARDING = 'onboarding',
  INTAKE_PENDING = 'intake_pending',
  ELIGIBILITY_PENDING = 'eligibility_pending',
  CONSENT_PENDING = 'consent_pending',
  ACTIVE = 'active',
  ASSIGNED = 'assigned',
  IN_CONSULTATION = 'in_consultation',
  SUSPENDED = 'suspended',
}

export enum ConsultationStatus {
  PENDING = 'pending',
  IN_REVIEW = 'in_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum PrescriptionStatus {
  DRAFT = 'draft',
  PENDING_APPROVAL = 'pending_approval',
  APPROVED = 'approved',
  SUBMITTED = 'submitted',
  FULFILLED = 'fulfilled',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
}

export enum OrderStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  FAILED = 'failed',
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  PAST_DUE = 'past_due',
  CANCELLED = 'cancelled',
  PAUSED = 'paused',
  TRIALING = 'trialing',
}

export enum PaymentStatus {
  PENDING = 'pending',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
  REFUNDED = 'refunded',
  PARTIALLY_REFUNDED = 'partially_refunded',
}

export enum ProviderNetwork {
  MDI_HEALTH = 'mdi_health',
  OPENLOOP = 'openloop',
  WHEEL = 'wheel',
  STEADYMD = 'steadymd',
  HEALTHIE = 'healthie',
  BELUGA = 'beluga',
  INTERNAL = 'internal',
}

export enum PharmacyNetwork {
  EMPOWER = 'empower',
  HALLANDALE = 'hallandale',
  APS = 'aps',
  RED_ROCK = 'red_rock',
  TRUEPILL = 'truepill',
  CAPSULE = 'capsule',
  ALTO = 'alto',
  INTERNAL = 'internal',
}

export enum PaymentProvider {
  STRIPE = 'stripe',
  AUTHORIZE_NET = 'authorize_net',
  NMI = 'nmi',
  EASY_PAY_DIRECT = 'easy_pay_direct',
  FRAME = 'frame',
}

export enum AuditAction {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  LOGIN = 'login',
  LOGOUT = 'logout',
  EXPORT = 'export',
  PHI_ACCESS = 'phi_access',
}

export enum NotificationChannel {
  EMAIL = 'email',
  SMS = 'sms',
  IN_APP = 'in_app',
  PUSH = 'push',
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export * from './schemas';
