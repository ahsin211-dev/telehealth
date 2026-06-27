export interface CreatePatientInput {
  patientId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  email: string;
  phone?: string;
  address?: Record<string, string>;
}

export interface SubmitIntakeInput {
  externalPatientId: string;
  intakeData: Record<string, unknown>;
}

export interface AssignProviderInput {
  externalPatientId: string;
  specialty?: string;
  state?: string;
}

export interface CreateConsultationInput {
  externalPatientId: string;
  externalProviderId?: string;
  chiefComplaint?: string;
}

export interface SubmitClinicalDocInput {
  externalConsultationId: string;
  documentation: Record<string, unknown>;
}

export interface ProviderNetworkAdapter {
  readonly networkName: string;
  createPatient(input: CreatePatientInput): Promise<{ externalPatientId: string }>;
  submitIntake(input: SubmitIntakeInput): Promise<{ success: boolean }>;
  assignProvider(input: AssignProviderInput): Promise<{ externalProviderId: string }>;
  createConsultation(input: CreateConsultationInput): Promise<{ externalConsultationId: string }>;
  submitClinicalDocumentation(input: SubmitClinicalDocInput): Promise<{ success: boolean }>;
  getConsultationStatus(externalConsultationId: string): Promise<{ status: string; details?: Record<string, unknown> }>;
  handleProviderWebhook(payload: Record<string, unknown>, signature?: string): Promise<{ eventType: string; data: Record<string, unknown> }>;
  syncProviderStatus(externalPatientId: string): Promise<{ status: string }>;
}
