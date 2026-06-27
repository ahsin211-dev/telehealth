'use client';

import { useState } from 'react';
import { consentSignSchema } from '@telehealth/shared';
import { api, ApiError } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { asArray } from '@/lib/utils';

interface ConsentForm {
  id: string;
  title: string;
  content: string;
  signed?: boolean;
}

export default function ConsentPage() {
  const [signatures, setSignatures] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [signingId, setSigningId] = useState<string | null>(null);

  const handleSign = async (formId: string) => {
    setError(null);
    const signatureData = signatures[formId] || '';

    const result = consentSignSchema.safeParse({ consentFormId: formId, signatureData });
    if (!result.success) {
      setError('Please type your full legal name to sign.');
      return;
    }

    setSigningId(formId);
    try {
      await api.signConsent(result.data);
      window.location.reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to sign consent form.');
    } finally {
      setSigningId(null);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Consent forms</h1>
        <p className="mt-1 text-surface-500">Review and sign required consent documents.</p>
      </div>

      {error && <Alert variant="error" onDismiss={() => setError(null)}>{error}</Alert>}

      <PageState load={() => api.getConsentForms()}>
        {(forms) => (
          <div className="space-y-4">
            {asArray<ConsentForm>(forms).length === 0 ? (
              <Alert variant="info">No consent forms are currently required.</Alert>
            ) : (
              asArray<ConsentForm>(forms).map((form) => (
                <Card key={form.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>{form.title}</CardTitle>
                      {form.signed ? (
                        <Badge variant="success">Signed</Badge>
                      ) : (
                        <Badge variant="warning">Pending</Badge>
                      )}
                    </div>
                    <CardDescription>Please read carefully before signing.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="max-h-48 overflow-y-auto rounded-lg bg-surface-50 p-4 text-sm text-surface-700">
                      {form.content || 'By signing this form, you consent to receive telehealth services and acknowledge that you have read and understand the privacy practices and treatment policies.'}
                    </div>
                    {!form.signed && (
                      <>
                        <div>
                          <label className="mb-1.5 block text-sm font-medium text-surface-700">
                            Type your full legal name to sign
                          </label>
                          <input
                            className="block w-full rounded-lg border border-surface-300 px-3 py-2 text-sm italic"
                            placeholder="John Doe"
                            value={signatures[form.id] || ''}
                            onChange={(e) => setSignatures((s) => ({ ...s, [form.id]: e.target.value }))}
                          />
                        </div>
                        <Button onClick={() => handleSign(form.id)} isLoading={signingId === form.id}>
                          Sign document
                        </Button>
                      </>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}
      </PageState>
    </div>
  );
}
