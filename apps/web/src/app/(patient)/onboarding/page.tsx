'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, ChevronRight, ChevronLeft } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { cn } from '@/lib/utils';

const STEPS = [
  { id: 'profile', title: 'Profile', description: 'Basic information' },
  { id: 'address', title: 'Address', description: 'Shipping & billing' },
  { id: 'emergency', title: 'Emergency contact', description: 'Who to reach' },
  { id: 'insurance', title: 'Insurance', description: 'Coverage details' },
  { id: 'review', title: 'Review', description: 'Confirm & submit' },
];

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const [form, setForm] = useState({
    gender: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    zipCode: '',
    emergencyName: '',
    emergencyPhone: '',
    emergencyRelation: '',
    insuranceProvider: '',
    insuranceMemberId: '',
    insuranceGroup: '',
  });

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const validateStep = (): boolean => {
    switch (currentStep) {
      case 0:
        return !!form.gender;
      case 1:
        return !!(form.addressLine1 && form.city && form.state && form.zipCode);
      case 2:
        return !!(form.emergencyName && form.emergencyPhone);
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (!validateStep()) {
      setError('Please fill in all required fields.');
      return;
    }
    setError(null);
    if (currentStep < STEPS.length - 1) {
      setCurrentStep((s) => s + 1);
    }
  };

  const handleBack = () => {
    setError(null);
    if (currentStep > 0) setCurrentStep((s) => s - 1);
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await api.updatePatientProfile(form);
      setCompleted(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save profile.');
    } finally {
      setIsLoading(false);
    }
  };

  if (completed) {
    return (
      <div className="mx-auto max-w-lg text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <Check className="h-8 w-8 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold text-surface-900">Onboarding complete!</h1>
        <p className="mt-2 text-surface-500">Your profile has been saved. Continue to intake to complete your health assessment.</p>
        <Link href="/intake" className="mt-6 inline-block">
          <Button>Continue to intake</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Patient onboarding</h1>
        <p className="mt-1 text-surface-500">Complete your profile to get started with care.</p>
      </div>

      {/* Step indicator */}
      <nav aria-label="Onboarding progress">
        <ol className="flex items-center gap-2 overflow-x-auto pb-2">
          {STEPS.map((step, index) => (
            <li key={step.id} className="flex items-center">
              <div
                className={cn(
                  'flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap',
                  index === currentStep
                    ? 'bg-brand-600 text-white'
                    : index < currentStep
                      ? 'bg-brand-100 text-brand-700'
                      : 'bg-surface-100 text-surface-500',
                )}
              >
                {index < currentStep ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">
                    {index + 1}
                  </span>
                )}
                <span className="hidden sm:inline">{step.title}</span>
              </div>
              {index < STEPS.length - 1 && (
                <ChevronRight className="mx-1 h-4 w-4 shrink-0 text-surface-300" />
              )}
            </li>
          ))}
        </ol>
      </nav>

      {error && (
        <Alert variant="error" onDismiss={() => setError(null)}>{error}</Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{STEPS[currentStep].title}</CardTitle>
          <CardDescription>{STEPS[currentStep].description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {currentStep === 0 && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-surface-700">Gender</label>
              <select
                value={form.gender}
                onChange={(e) => updateField('gender', e.target.value)}
                className="block w-full rounded-lg border border-surface-300 px-3 py-2 text-sm"
              >
                <option value="">Select gender</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="non_binary">Non-binary</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </select>
            </div>
          )}

          {currentStep === 1 && (
            <>
              <Input label="Address line 1" value={form.addressLine1} onChange={(e) => updateField('addressLine1', e.target.value)} required />
              <Input label="Address line 2" value={form.addressLine2} onChange={(e) => updateField('addressLine2', e.target.value)} />
              <div className="grid grid-cols-2 gap-4">
                <Input label="City" value={form.city} onChange={(e) => updateField('city', e.target.value)} required />
                <Input label="State" value={form.state} onChange={(e) => updateField('state', e.target.value)} required />
              </div>
              <Input label="ZIP code" value={form.zipCode} onChange={(e) => updateField('zipCode', e.target.value)} required />
            </>
          )}

          {currentStep === 2 && (
            <>
              <Input label="Contact name" value={form.emergencyName} onChange={(e) => updateField('emergencyName', e.target.value)} required />
              <Input label="Phone number" type="tel" value={form.emergencyPhone} onChange={(e) => updateField('emergencyPhone', e.target.value)} required />
              <Input label="Relationship" value={form.emergencyRelation} onChange={(e) => updateField('emergencyRelation', e.target.value)} />
            </>
          )}

          {currentStep === 3 && (
            <>
              <Input label="Insurance provider" value={form.insuranceProvider} onChange={(e) => updateField('insuranceProvider', e.target.value)} />
              <Input label="Member ID" value={form.insuranceMemberId} onChange={(e) => updateField('insuranceMemberId', e.target.value)} />
              <Input label="Group number" value={form.insuranceGroup} onChange={(e) => updateField('insuranceGroup', e.target.value)} />
              <p className="text-sm text-surface-500">Insurance is optional. You can add this later.</p>
            </>
          )}

          {currentStep === 4 && (
            <dl className="space-y-3 text-sm">
              {Object.entries(form).filter(([, v]) => v).map(([key, value]) => (
                <div key={key} className="flex justify-between border-b border-surface-100 pb-2">
                  <dt className="text-surface-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}</dt>
                  <dd className="font-medium text-surface-900">{value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="flex justify-between pt-4">
            <Button variant="outline" onClick={handleBack} disabled={currentStep === 0}>
              <ChevronLeft className="h-4 w-4" />
              Back
            </Button>
            {currentStep < STEPS.length - 1 ? (
              <Button onClick={handleNext}>
                Continue
                <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} isLoading={isLoading}>
                Complete onboarding
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
