import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  phone: z.string().min(10).max(20).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const onboardingSchema = z.object({
  addressLine1: z.string().min(1),
  addressLine2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().length(2),
  zipCode: z.string().min(5).max(10),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
  preferredPharmacyId: z.string().uuid().optional(),
});

export const intakeAnswerSchema = z.object({
  questionId: z.string(),
  answer: z.union([z.string(), z.boolean(), z.number(), z.array(z.string())]),
});

export const intakeSubmissionSchema = z.object({
  formId: z.string().uuid(),
  answers: z.array(intakeAnswerSchema),
});

export const eligibilitySubmissionSchema = z.object({
  questionnaireId: z.string().uuid(),
  answers: z.array(intakeAnswerSchema),
});

export const consentSignSchema = z.object({
  consentFormId: z.string().uuid(),
  signatureData: z.string().min(1),
  ipAddress: z.string().optional(),
  userAgent: z.string().optional(),
});

export const appointmentCreateSchema = z.object({
  providerId: z.string().uuid(),
  scheduledAt: z.string().datetime(),
  durationMinutes: z.number().int().min(15).max(120).default(30),
  notes: z.string().optional(),
});

export const messageCreateSchema = z.object({
  recipientId: z.string().uuid(),
  subject: z.string().min(1).max(200),
  body: z.string().min(1).max(10000),
  consultationId: z.string().uuid().optional(),
});

export const clinicalNoteSchema = z.object({
  consultationId: z.string().uuid(),
  subjective: z.string().optional(),
  objective: z.string().optional(),
  assessment: z.string().optional(),
  plan: z.string().optional(),
  isSigned: z.boolean().default(false),
});

export const prescriptionApprovalSchema = z.object({
  prescriptionId: z.string().uuid(),
  approved: z.boolean(),
  rejectionReason: z.string().optional(),
  pharmacyId: z.string().uuid().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type OnboardingInput = z.infer<typeof onboardingSchema>;
export type IntakeSubmissionInput = z.infer<typeof intakeSubmissionSchema>;
export type EligibilitySubmissionInput = z.infer<typeof eligibilitySubmissionSchema>;
export type ConsentSignInput = z.infer<typeof consentSignSchema>;
export type AppointmentCreateInput = z.infer<typeof appointmentCreateSchema>;
export type MessageCreateInput = z.infer<typeof messageCreateSchema>;
export type ClinicalNoteInput = z.infer<typeof clinicalNoteSchema>;
export type PrescriptionApprovalInput = z.infer<typeof prescriptionApprovalSchema>;
