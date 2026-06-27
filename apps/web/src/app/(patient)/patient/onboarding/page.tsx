'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { onboardingSchema } from '@telehealth/shared';
import { Button, Input, Card, CardTitle, CardDescription, Alert } from '@/components/ui';

const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
];

export default function OnboardingPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    zipCode: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  function updateField(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});

    const result = onboardingSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setIsLoading(false);
    router.push('/patient/intake');
  }

  return (
    <div className="page-container max-w-2xl">
      <div className="mb-8">
        <div className="mb-4 flex gap-2">
          {[1, 2, 3, 4].map((step) => (
            <div
              key={step}
              className={`h-2 flex-1 rounded-full ${step === 1 ? 'bg-primary-600' : 'bg-slate-200'}`}
            />
          ))}
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Complete Your Profile</h1>
        <p className="mt-1 text-slate-500">Step 1 of 4 — Tell us where to send your prescriptions</p>
      </div>

      <Card padding="lg">
        <CardTitle>Shipping & Contact Information</CardTitle>
        <CardDescription>We need your address for prescription delivery and emergency contact details.</CardDescription>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input
            label="Street Address"
            name="addressLine1"
            value={form.addressLine1}
            onChange={(e) => updateField('addressLine1', e.target.value)}
            error={errors.addressLine1}
          />
          <Input
            label="Apt, Suite, etc. (optional)"
            name="addressLine2"
            value={form.addressLine2}
            onChange={(e) => updateField('addressLine2', e.target.value)}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="City"
              name="city"
              value={form.city}
              onChange={(e) => updateField('city', e.target.value)}
              error={errors.city}
            />
            <div className="w-full">
              <label htmlFor="state" className="form-label">State</label>
              <select
                id="state"
                name="state"
                value={form.state}
                onChange={(e) => updateField('state', e.target.value)}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              >
                <option value="">Select</option>
                {US_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              {errors.state && <p className="form-error">{errors.state}</p>}
            </div>
            <Input
              label="ZIP Code"
              name="zipCode"
              value={form.zipCode}
              onChange={(e) => updateField('zipCode', e.target.value)}
              error={errors.zipCode}
            />
          </div>

          <Alert variant="info" title="Emergency Contact">
            Optional but recommended for your safety during care.
          </Alert>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Emergency Contact Name"
              name="emergencyContactName"
              value={form.emergencyContactName}
              onChange={(e) => updateField('emergencyContactName', e.target.value)}
            />
            <Input
              label="Emergency Contact Phone"
              type="tel"
              name="emergencyContactPhone"
              value={form.emergencyContactPhone}
              onChange={(e) => updateField('emergencyContactPhone', e.target.value)}
            />
          </div>

          <Button type="submit" className="w-full" isLoading={isLoading}>
            Continue to Medical Intake
          </Button>
        </form>
      </Card>
    </div>
  );
}
