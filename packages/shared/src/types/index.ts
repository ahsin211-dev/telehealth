export enum UserRole {
  PATIENT = 'patient',
  PROVIDER = 'provider',
  ADMIN = 'admin',
  SUPPORT = 'support',
  PHARMACY_ADMIN = 'pharmacy_admin',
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
  ASSIGNED = 'assigned',
  IN_PROGRESS = 'in_progress',
  AWAITING_REVIEW = 'awaiting_review',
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
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  REJECTED = 'rejected',
}

export enum PharmacyOrderStatus {
  RECEIVED = 'received',
  PROCESSING = 'processing',
  READY = 'ready',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  FAILED = 'failed',
}

export enum SubscriptionStatus {
  TRIALING = 'trialing',
  ACTIVE = 'active',
  PAST_DUE = 'past_due',
  CANCELLED = 'cancelled',
  PAUSED = 'paused',
}

export enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
  REFUNDED = 'refunded',
  PARTIALLY_REFUNDED = 'partially_refunded',
}

export enum ConsentStatus {
  PENDING = 'pending',
  SIGNED = 'signed',
  REVOKED = 'revoked',
}

export enum AppointmentStatus {
  SCHEDULED = 'scheduled',
  CONFIRMED = 'confirmed',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  NO_SHOW = 'no_show',
}

export enum ProviderNetwork {
  MDI_HEALTH = 'mdi_health',
  OPENLOOP = 'openloop',
  WHEEL = 'wheel',
  STEADYMD = 'steadymd',
  HEALTHIE = 'healthie',
  BELUGA_HEALTH = 'beluga_health',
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
  CONSENT_SIGNED = 'consent_signed',
  PAYMENT = 'payment',
  WEBHOOK = 'webhook',
}

export enum NotificationChannel {
  EMAIL = 'email',
  SMS = 'sms',
  IN_APP = 'in_app',
  PUSH = 'push',
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  patientId?: string;
  providerId?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
  details?: unknown;
}
