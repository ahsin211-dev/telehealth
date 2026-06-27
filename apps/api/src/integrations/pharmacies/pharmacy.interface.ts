export interface SubmitPrescriptionInput {
  prescriptionId: string;
  patientId: string;
  items: Array<{
    medicationName: string;
    dosage?: string;
    frequency?: string;
    quantity?: number;
    refills?: number;
    instructions?: string;
  }>;
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    zipCode: string;
  };
}

export interface PharmacyAdapter {
  readonly pharmacyName: string;
  submitPrescription(input: SubmitPrescriptionInput): Promise<{ externalOrderId: string }>;
  getOrderStatus(externalOrderId: string): Promise<{ status: string; trackingNumber?: string; carrier?: string }>;
  cancelOrder(externalOrderId: string): Promise<{ success: boolean }>;
  syncInventory(): Promise<{ items: Array<{ sku: string; inStock: boolean }> }>;
  handlePharmacyWebhook(payload: Record<string, unknown>, signature?: string): Promise<{ eventType: string; data: Record<string, unknown> }>;
  getShippingStatus(externalOrderId: string): Promise<{ status: string; trackingNumber?: string; carrier?: string; estimatedDelivery?: string }>;
}
