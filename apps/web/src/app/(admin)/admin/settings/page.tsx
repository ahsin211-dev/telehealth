'use client';

import { useState, useEffect } from 'react';
import { api, ApiError } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';

export default function AdminSettingsPage() {
  const [platformName, setPlatformName] = useState('');
  const [supportEmail, setSupportEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setError(null);
    setSuccess(false);
    setIsSaving(true);
    try {
      await api.patch('/admin/settings', { platformName, supportEmail });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Settings</h1>
        <p className="mt-1 text-surface-500">Platform configuration and preferences.</p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success" title="Saved">Settings updated successfully.</Alert>}

      <PageState load={() => api.getAdminSettings()}>
        {(settings) => (
          <SettingsForm
            settings={settings}
            platformName={platformName}
            supportEmail={supportEmail}
            setPlatformName={setPlatformName}
            setSupportEmail={setSupportEmail}
            onSave={handleSave}
            isSaving={isSaving}
          />
        )}
      </PageState>
    </div>
  );
}

function SettingsForm({
  settings,
  platformName,
  supportEmail,
  setPlatformName,
  setSupportEmail,
  onSave,
  isSaving,
}: {
  settings: Record<string, unknown>;
  platformName: string;
  supportEmail: string;
  setPlatformName: (v: string) => void;
  setSupportEmail: (v: string) => void;
  onSave: () => void;
  isSaving: boolean;
}) {
  useEffect(() => {
    if (!platformName && settings.platformName) setPlatformName(settings.platformName as string);
    if (!supportEmail && settings.supportEmail) setSupportEmail(settings.supportEmail as string);
  }, [settings, platformName, supportEmail, setPlatformName, setSupportEmail]);

  return (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>General</CardTitle>
                  <CardDescription>Basic platform settings</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    label="Platform name"
                    value={platformName || (settings.platformName as string) || ''}
                    onChange={(e) => setPlatformName(e.target.value)}
                  />
                  <Input
                    label="Support email"
                    type="email"
                    value={supportEmail || (settings.supportEmail as string) || ''}
                    onChange={(e) => setSupportEmail(e.target.value)}
                  />
                  <Button onClick={onSave} isLoading={isSaving}>Save settings</Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Integrations</CardTitle>
                  <CardDescription>Connected services</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-surface-600">
                  <p>Payment provider: {(settings.paymentProvider as string) || 'Stripe'}</p>
                  <p>Pharmacy network: {(settings.pharmacyNetwork as string) || 'Internal'}</p>
                  <p>Provider network: {(settings.providerNetwork as string) || 'Internal'}</p>
                </CardContent>
              </Card>
            </>
  );
}
