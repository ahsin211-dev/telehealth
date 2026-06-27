export * from './user.entity';
export * from './refresh-token.entity';
export * from './patient.entity';
export * from './patient-profile.entity';
export * from './intake.entity';
export * from './consent.entity';
export * from './provider-profile.entity';
export * from './provider.entity';
export * from './appointment.entity';
export * from './prescription.entity';
export * from './pharmacy.entity';
export * from './payment.entity';
export * from './support.entity';
export * from './audit.entity';

import { User, Role } from './user.entity';
import { RefreshToken } from './refresh-token.entity';
import { Patient } from './patient.entity';
import { PatientProfile, PatientMedicalHistory } from './patient-profile.entity';
import {
  MedicalIntakeForm,
  IntakeAnswer,
  EligibilityQuestionnaire,
  EligibilityResult,
} from './intake.entity';
import { ConsentForm, PatientConsent } from './consent.entity';
import { Provider, ProviderAssignment } from './provider.entity';
import { ProviderProfile } from './provider-profile.entity';
import { Appointment, Consultation, ClinicalNote } from './appointment.entity';
import { Prescription, PrescriptionItem } from './prescription.entity';
import { Pharmacy, PharmacyOrder, PharmacyOrderStatusHistory } from './pharmacy.entity';
import { Subscription, Payment, Invoice, Refund } from './payment.entity';
import { LabOrder, LabResult, Message, Notification, SupportTicket } from './support.entity';
import { AuditLog, AdminAction, WebhookEvent, IntegrationLog, BackgroundJob } from './audit.entity';

export const entities = [
  User,
  Role,
  RefreshToken,
  Patient,
  PatientProfile,
  PatientMedicalHistory,
  MedicalIntakeForm,
  IntakeAnswer,
  EligibilityQuestionnaire,
  EligibilityResult,
  ConsentForm,
  PatientConsent,
  Provider,
  ProviderProfile,
  ProviderAssignment,
  Appointment,
  Consultation,
  ClinicalNote,
  Prescription,
  PrescriptionItem,
  Pharmacy,
  PharmacyOrder,
  PharmacyOrderStatusHistory,
  Subscription,
  Payment,
  Invoice,
  Refund,
  LabOrder,
  LabResult,
  Message,
  Notification,
  SupportTicket,
  AuditLog,
  AdminAction,
  WebhookEvent,
  IntegrationLog,
  BackgroundJob,
];
