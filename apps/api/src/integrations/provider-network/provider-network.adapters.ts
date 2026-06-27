import { Injectable } from '@nestjs/common';
import { ProviderNetwork } from '@telehealth/shared';
import {
  ProviderNetworkAdapter,
  CreatePatientInput,
  SubmitIntakeInput,
  AssignProviderInput,
  CreateConsultationInput,
  SubmitClinicalDocInput,
} from './provider-network.interface';

abstract class BaseProviderAdapter implements ProviderNetworkAdapter {
  abstract readonly networkName: string;

  async createPatient(input: CreatePatientInput): Promise<{ externalPatientId: string }> {
    return { externalPatientId: `${this.networkName}_${input.patientId}` };
  }

  async submitIntake(input: SubmitIntakeInput): Promise<{ success: boolean }> {
    return { success: true };
  }

  async assignProvider(input: AssignProviderInput): Promise<{ externalProviderId: string }> {
    return { externalProviderId: `${this.networkName}_provider_${Date.now()}` };
  }

  async createConsultation(input: CreateConsultationInput): Promise<{ externalConsultationId: string }> {
    return { externalConsultationId: `${this.networkName}_consult_${Date.now()}` };
  }

  async submitClinicalDocumentation(input: SubmitClinicalDocInput): Promise<{ success: boolean }> {
    return { success: true };
  }

  async getConsultationStatus(externalConsultationId: string): Promise<{ status: string }> {
    return { status: 'pending' };
  }

  async handleProviderWebhook(payload: Record<string, unknown>): Promise<{ eventType: string; data: Record<string, unknown> }> {
    return { eventType: 'unknown', data: payload };
  }

  async syncProviderStatus(externalPatientId: string): Promise<{ status: string }> {
    return { status: 'synced' };
  }
}

@Injectable()
export class MdiHealthAdapter extends BaseProviderAdapter {
  readonly networkName = ProviderNetwork.MDI_HEALTH;
}

@Injectable()
export class OpenLoopAdapter extends BaseProviderAdapter {
  readonly networkName = ProviderNetwork.OPENLOOP;
}

@Injectable()
export class WheelAdapter extends BaseProviderAdapter {
  readonly networkName = ProviderNetwork.WHEEL;
}

@Injectable()
export class SteadyMdAdapter extends BaseProviderAdapter {
  readonly networkName = ProviderNetwork.STEADYMD;
}

@Injectable()
export class HealthieAdapter extends BaseProviderAdapter {
  readonly networkName = ProviderNetwork.HEALTHIE;
}

@Injectable()
export class BelugaHealthAdapter extends BaseProviderAdapter {
  readonly networkName = ProviderNetwork.BELUGA_HEALTH;
}

@Injectable()
export class InternalProviderAdapter extends BaseProviderAdapter {
  readonly networkName = ProviderNetwork.INTERNAL;
}

@Injectable()
export class ProviderNetworkFactory {
  private adapters: Map<string, ProviderNetworkAdapter> = new Map();

  constructor(
    mdi: MdiHealthAdapter,
    openloop: OpenLoopAdapter,
    wheel: WheelAdapter,
    steadymd: SteadyMdAdapter,
    healthie: HealthieAdapter,
    beluga: BelugaHealthAdapter,
    internal: InternalProviderAdapter,
  ) {
    this.adapters = new Map<string, ProviderNetworkAdapter>([
      [ProviderNetwork.MDI_HEALTH, mdi],
      [ProviderNetwork.OPENLOOP, openloop],
      [ProviderNetwork.WHEEL, wheel],
      [ProviderNetwork.STEADYMD, steadymd],
      [ProviderNetwork.HEALTHIE, healthie],
      [ProviderNetwork.BELUGA_HEALTH, beluga],
      [ProviderNetwork.INTERNAL, internal],
    ]);
  }

  getAdapter(network: string): ProviderNetworkAdapter {
    const adapter = this.adapters.get(network);
    if (!adapter) {
      throw new Error(`Unknown provider network: ${network}`);
    }
    return adapter;
  }

  listNetworks(): string[] {
    return Array.from(this.adapters.keys());
  }
}
