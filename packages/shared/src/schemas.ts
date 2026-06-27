import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  phone: z.string().optional(),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const intakeAnswerSchema = z.object({
  questionId: z.string().uuid(),
  answer: z.union([z.string(), z.boolean(), z.number(), z.array(z.string())]),
});

export const submitIntakeSchema = z.object({
  formId: z.string().uuid(),
  answers: z.array(intakeAnswerSchema).min(1),
});

export const eligibilityAnswerSchema = z.object({
  questionId: z.string(),
  answer: z.union([z.string(), z.boolean(), z.number()]),
});

export const submitEligibilitySchema = z.object({
  questionnaireId: z.string().uuid(),
  answers: z.array(eligibilityAnswerSchema).min(1),
});

export const consentSignSchema = z.object({
  consentFormId: z.string().uuid(),
  signatureData: z.string().min(1),
  ipAddress: z.string().optional(),
});

export const createAppointmentSchema = z.object({
  providerId: z.string().uuid().optional(),
  scheduledAt: z.string().datetime(),
  type: z.enum(['video', 'phone', 'async']),
  notes: z.string().optional(),
});

export const createMessageSchema = z.object({
  recipientId: z.string().uuid(),
  subject: z.string().max(200).optional(),
  body: z.string().min(1).max(10000),
});

export const clinicalNoteSchema = z.object({
  consultationId: z.string().uuid(),
  content: z.string().min(1),
  noteType: z.enum(['soap', 'progress', 'assessment']).default('soap'),
});

export const prescriptionApprovalSchema = z.object({
  prescriptionId: z.string().uuid(),
  approved: z.boolean(),
  notes: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type SubmitIntakeInput = z.infer<typeof submitIntakeSchema>;
export type SubmitEligibilityInput = z.infer<typeof submitEligibilitySchema>;
export type ConsentSignInput = z.infer<typeof consentSignSchema>;
