export interface CreatePatientInput {
  patientId: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  phone?: string;
  metadata?: Record<string, unknown>;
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
  type: string;
  metadata?: Record<string, unknown>;
}

export interface SubmitClinicalDocInput {
  externalConsultationId: string;
  content: string;
  noteType: string;
}

export interface ProviderNetworkAdapter {
  readonly networkName: string;
  createPatient(input: CreatePatientInput): Promise<{ externalPatientId: string }>;
  submitIntake(input: SubmitIntakeInput): Promise<{ success: boolean }>;
  assignProvider(input: AssignProviderInput): Promise<{ externalProviderId: string; externalAssignmentId: string }>;
  createConsultation(input: CreateConsultationInput): Promise<{ externalConsultationId: string }>;
  submitClinicalDocumentation(input: SubmitClinicalDocInput): Promise<{ success: boolean }>;
  getConsultationStatus(externalConsultationId: string): Promise<{ status: string; metadata?: Record<string, unknown> }>;
  handleProviderWebhook(payload: Record<string, unknown>, signature?: string): Promise<{ eventType: string; data: Record<string, unknown> }>;
  syncProviderStatus(externalPatientId: string): Promise<{ status: string; metadata?: Record<string, unknown> }>;
}
