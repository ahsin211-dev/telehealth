import { Injectable, Logger } from '@nestjs/common';
import { ProviderNetwork } from '@telehealth/shared';
import {
  ProviderNetworkAdapter,
  CreatePatientInput,
  SubmitIntakeInput,
  AssignProviderInput,
  CreateConsultationInput,
  SubmitClinicalDocInput,
} from './provider-network.interface';
import { IntegrationLogService } from '../../modules/integration-log/integration-log.service';

abstract class BaseProviderAdapter implements ProviderNetworkAdapter {
  abstract readonly networkName: string;
  protected readonly logger = new Logger(this.constructor.name);

  constructor(protected integrationLog: IntegrationLogService) {}

  protected async logOperation(
    operation: string,
    referenceId: string,
    request: Record<string, unknown>,
    response: Record<string, unknown>,
    status: string,
    startTime: number,
  ) {
    await this.integrationLog.log({
      integration: this.networkName,
      direction: 'outbound',
      operation,
      referenceId,
      request,
      response,
      status,
      durationMs: Date.now() - startTime,
    });
  }

  abstract createPatient(input: CreatePatientInput): Promise<{ externalPatientId: string }>;
  abstract submitIntake(input: SubmitIntakeInput): Promise<{ success: boolean }>;
  abstract assignProvider(input: AssignProviderInput): Promise<{ externalProviderId: string; externalAssignmentId: string }>;
  abstract createConsultation(input: CreateConsultationInput): Promise<{ externalConsultationId: string }>;
  abstract submitClinicalDocumentation(input: SubmitClinicalDocInput): Promise<{ success: boolean }>;
  abstract getConsultationStatus(externalConsultationId: string): Promise<{ status: string; metadata?: Record<string, unknown> }>;
  abstract handleProviderWebhook(payload: Record<string, unknown>, signature?: string): Promise<{ eventType: string; data: Record<string, unknown> }>;
  abstract syncProviderStatus(externalPatientId: string): Promise<{ status: string; metadata?: Record<string, unknown> }>;
}

@Injectable()
export class MdiHealthAdapter extends BaseProviderAdapter {
  readonly networkName: ProviderNetwork = ProviderNetwork.MDI_HEALTH;

  async createPatient(input: CreatePatientInput) {
    const start = Date.now();
    const externalPatientId = `mdi_${input.patientId}`;
    await this.logOperation('createPatient', input.patientId, { ...input, email: '[REDACTED]' }, { externalPatientId }, 'success', start);
    return { externalPatientId };
  }

  async submitIntake(input: SubmitIntakeInput) {
    const start = Date.now();
    await this.logOperation('submitIntake', input.externalPatientId, { patientId: input.externalPatientId }, { success: true }, 'success', start);
    return { success: true };
  }

  async assignProvider(input: AssignProviderInput) {
    const start = Date.now();
    const result = { externalProviderId: `mdi_prov_${Date.now()}`, externalAssignmentId: `mdi_assign_${Date.now()}` };
    await this.logOperation('assignProvider', input.externalPatientId, input as unknown as Record<string, unknown>, result, 'success', start);
    return result;
  }

  async createConsultation(input: CreateConsultationInput) {
    const start = Date.now();
    const result = { externalConsultationId: `mdi_consult_${Date.now()}` };
    await this.logOperation('createConsultation', input.externalPatientId, input as unknown as Record<string, unknown>, result, 'success', start);
    return result;
  }

  async submitClinicalDocumentation(input: SubmitClinicalDocInput) {
    const start = Date.now();
    await this.logOperation('submitClinicalDocumentation', input.externalConsultationId, { noteType: input.noteType }, { success: true }, 'success', start);
    return { success: true };
  }

  async getConsultationStatus(externalConsultationId: string) {
    return { status: 'in_review', metadata: { network: this.networkName } };
  }

  async handleProviderWebhook(payload: Record<string, unknown>) {
    return { eventType: String(payload.event_type || 'status_update'), data: payload };
  }

  async syncProviderStatus(externalPatientId: string) {
    return { status: 'active', metadata: { network: this.networkName } };
  }
}

@Injectable()
export class OpenLoopAdapter extends MdiHealthAdapter {
  readonly networkName: ProviderNetwork = ProviderNetwork.OPENLOOP;
}

@Injectable()
export class WheelAdapter extends MdiHealthAdapter {
  readonly networkName: ProviderNetwork = ProviderNetwork.WHEEL;
}

@Injectable()
export class SteadyMdAdapter extends MdiHealthAdapter {
  readonly networkName: ProviderNetwork = ProviderNetwork.STEADYMD;
}

@Injectable()
export class HealthieAdapter extends MdiHealthAdapter {
  readonly networkName: ProviderNetwork = ProviderNetwork.HEALTHIE;
}

@Injectable()
export class BelugaAdapter extends MdiHealthAdapter {
  readonly networkName: ProviderNetwork = ProviderNetwork.BELUGA;
}

@Injectable()
export class InternalProviderAdapter extends MdiHealthAdapter {
  readonly networkName: ProviderNetwork = ProviderNetwork.INTERNAL;
}

@Injectable()
export class ProviderNetworkFactory {
  constructor(
    private mdi: MdiHealthAdapter,
    private openloop: OpenLoopAdapter,
    private wheel: WheelAdapter,
    private steadymd: SteadyMdAdapter,
    private healthie: HealthieAdapter,
    private beluga: BelugaAdapter,
    private internal: InternalProviderAdapter,
  ) {}

  getAdapter(network: ProviderNetwork): ProviderNetworkAdapter {
    const map: Record<string, ProviderNetworkAdapter> = {
      [ProviderNetwork.MDI_HEALTH]: this.mdi,
      [ProviderNetwork.OPENLOOP]: this.openloop,
      [ProviderNetwork.WHEEL]: this.wheel,
      [ProviderNetwork.STEADYMD]: this.steadymd,
      [ProviderNetwork.HEALTHIE]: this.healthie,
      [ProviderNetwork.BELUGA]: this.beluga,
      [ProviderNetwork.INTERNAL]: this.internal,
    };
    const adapter = map[network];
    if (!adapter) throw new Error(`Unknown provider network: ${network}`);
    return adapter;
  }
}
