import { Injectable } from '@nestjs/common';
import { PharmacyNetwork } from '@telehealth/shared';
import { PharmacyAdapter, SubmitPrescriptionInput } from './pharmacy.interface';

abstract class BasePharmacyAdapter implements PharmacyAdapter {
  abstract readonly pharmacyName: string;

  async submitPrescription(input: SubmitPrescriptionInput): Promise<{ externalOrderId: string }> {
    return { externalOrderId: `${this.pharmacyName}_order_${input.prescriptionId}` };
  }

  async getOrderStatus(externalOrderId: string): Promise<{ status: string }> {
    return { status: 'processing' };
  }

  async cancelOrder(externalOrderId: string): Promise<{ success: boolean }> {
    return { success: true };
  }

  async syncInventory(): Promise<{ items: Array<{ ndc: string; inStock: boolean }> }> {
    return { items: [] };
  }

  async handlePharmacyWebhook(payload: Record<string, unknown>): Promise<{ eventType: string; data: Record<string, unknown> }> {
    return { eventType: 'order_update', data: payload };
  }

  async getShippingStatus(externalOrderId: string): Promise<{ status: string }> {
    return { status: 'processing' };
  }
}

@Injectable() export class EmpowerAdapter extends BasePharmacyAdapter { readonly pharmacyName = PharmacyNetwork.EMPOWER; }
@Injectable() export class HallandaleAdapter extends BasePharmacyAdapter { readonly pharmacyName = PharmacyNetwork.HALLANDALE; }
@Injectable() export class ApsAdapter extends BasePharmacyAdapter { readonly pharmacyName = PharmacyNetwork.APS; }
@Injectable() export class RedRockAdapter extends BasePharmacyAdapter { readonly pharmacyName = PharmacyNetwork.RED_ROCK; }
@Injectable() export class TruepillAdapter extends BasePharmacyAdapter { readonly pharmacyName = PharmacyNetwork.TRUEPILL; }
@Injectable() export class CapsuleAdapter extends BasePharmacyAdapter { readonly pharmacyName = PharmacyNetwork.CAPSULE; }
@Injectable() export class AltoAdapter extends BasePharmacyAdapter { readonly pharmacyName = PharmacyNetwork.ALTO; }
@Injectable() export class InternalPharmacyAdapter extends BasePharmacyAdapter { readonly pharmacyName = PharmacyNetwork.INTERNAL; }

@Injectable()
export class PharmacyFactory {
  private adapters: Map<string, PharmacyAdapter> = new Map();

  constructor(
    empower: EmpowerAdapter,
    hallandale: HallandaleAdapter,
    aps: ApsAdapter,
    redRock: RedRockAdapter,
    truepill: TruepillAdapter,
    capsule: CapsuleAdapter,
    alto: AltoAdapter,
    internal: InternalPharmacyAdapter,
  ) {
    this.adapters = new Map<string, PharmacyAdapter>([
      [PharmacyNetwork.EMPOWER, empower],
      [PharmacyNetwork.HALLANDALE, hallandale],
      [PharmacyNetwork.APS, aps],
      [PharmacyNetwork.RED_ROCK, redRock],
      [PharmacyNetwork.TRUEPILL, truepill],
      [PharmacyNetwork.CAPSULE, capsule],
      [PharmacyNetwork.ALTO, alto],
      [PharmacyNetwork.INTERNAL, internal],
    ]);
  }

  getAdapter(network: string): PharmacyAdapter {
    const adapter = this.adapters.get(network);
    if (!adapter) throw new Error(`Unknown pharmacy: ${network}`);
    return adapter;
  }

  listPharmacies(): string[] {
    return Array.from(this.adapters.keys());
  }
}
