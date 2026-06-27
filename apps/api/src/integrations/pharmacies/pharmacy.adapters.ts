import { Injectable } from '@nestjs/common';
import { PharmacyNetwork } from '@telehealth/shared';
import { PharmacyAdapter, SubmitPrescriptionInput } from './pharmacy.interface';
import { IntegrationLogService } from '../../modules/integration-log/integration-log.service';

abstract class BasePharmacyAdapter implements PharmacyAdapter {
  abstract readonly pharmacyName: string;

  constructor(protected integrationLog: IntegrationLogService) {}

  protected async log(operation: string, ref: string, req: Record<string, unknown>, res: Record<string, unknown>) {
    await this.integrationLog.log({
      integration: this.pharmacyName,
      direction: 'outbound',
      operation,
      referenceId: ref,
      request: req,
      response: res,
      status: 'success',
    });
  }

  abstract submitPrescription(input: SubmitPrescriptionInput): Promise<{ externalOrderId: string }>;
  abstract getOrderStatus(externalOrderId: string): Promise<{ status: string; trackingNumber?: string; carrier?: string }>;
  abstract cancelOrder(externalOrderId: string): Promise<{ success: boolean }>;
  abstract syncInventory(): Promise<{ items: Array<{ sku: string; inStock: boolean }> }>;
  abstract handlePharmacyWebhook(payload: Record<string, unknown>, signature?: string): Promise<{ eventType: string; data: Record<string, unknown> }>;
  abstract getShippingStatus(externalOrderId: string): Promise<{ status: string; trackingNumber?: string; carrier?: string; estimatedDelivery?: string }>;
}

@Injectable()
export class EmpowerAdapter extends BasePharmacyAdapter {
  readonly pharmacyName: PharmacyNetwork = PharmacyNetwork.EMPOWER;

  async submitPrescription(input: SubmitPrescriptionInput) {
    const externalOrderId = `emp_${input.prescriptionId}`;
    await this.log('submitPrescription', input.prescriptionId, { prescriptionId: input.prescriptionId }, { externalOrderId });
    return { externalOrderId };
  }

  async getOrderStatus(externalOrderId: string) {
    return { status: 'processing' };
  }

  async cancelOrder() { return { success: true }; }
  async syncInventory() { return { items: [] }; }
  async handlePharmacyWebhook(payload: Record<string, unknown>) {
    return { eventType: String(payload.event || 'order_update'), data: payload };
  }
  async getShippingStatus(externalOrderId: string) {
    return { status: 'processing' };
  }
}

@Injectable()
export class TruepillAdapter extends EmpowerAdapter { readonly pharmacyName: PharmacyNetwork = PharmacyNetwork.TRUEPILL; }
@Injectable()
export class HallandaleAdapter extends EmpowerAdapter { readonly pharmacyName: PharmacyNetwork = PharmacyNetwork.HALLANDALE; }
@Injectable()
export class ApsAdapter extends EmpowerAdapter { readonly pharmacyName: PharmacyNetwork = PharmacyNetwork.APS; }
@Injectable()
export class RedRockAdapter extends EmpowerAdapter { readonly pharmacyName: PharmacyNetwork = PharmacyNetwork.RED_ROCK; }
@Injectable()
export class CapsuleAdapter extends EmpowerAdapter { readonly pharmacyName: PharmacyNetwork = PharmacyNetwork.CAPSULE; }
@Injectable()
export class AltoAdapter extends EmpowerAdapter { readonly pharmacyName: PharmacyNetwork = PharmacyNetwork.ALTO; }

@Injectable()
export class PharmacyFactory {
  constructor(
    private empower: EmpowerAdapter,
    private truepill: TruepillAdapter,
    private hallandale: HallandaleAdapter,
    private aps: ApsAdapter,
    private redRock: RedRockAdapter,
    private capsule: CapsuleAdapter,
    private alto: AltoAdapter,
  ) {}

  getAdapter(network: PharmacyNetwork): PharmacyAdapter {
    const map: Record<string, PharmacyAdapter> = {
      [PharmacyNetwork.EMPOWER]: this.empower,
      [PharmacyNetwork.TRUEPILL]: this.truepill,
      [PharmacyNetwork.HALLANDALE]: this.hallandale,
      [PharmacyNetwork.APS]: this.aps,
      [PharmacyNetwork.RED_ROCK]: this.redRock,
      [PharmacyNetwork.CAPSULE]: this.capsule,
      [PharmacyNetwork.ALTO]: this.alto,
    };
    const adapter = map[network];
    if (!adapter) throw new Error(`Unknown pharmacy network: ${network}`);
    return adapter;
  }
}
