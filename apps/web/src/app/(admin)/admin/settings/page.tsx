'use client';

import { useState } from 'react';
import { Settings, Save } from 'lucide-react';
import { Button, Input, Card, CardTitle, CardDescription, Alert } from '@/components/ui';

export default function AdminSettingsPage() {
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    platformName: 'CareConnect',
    supportEmail: 'support@careconnect.com',
    defaultTimezone: 'America/New_York',
    sessionTimeout: '30',
    maxLoginAttempts: '5',
    enableMfa: true,
    enableSmsNotifications: true,
    maintenanceMode: false,
    apiRateLimit: '100',
    webhookRetryAttempts: '3',
    dataRetentionDays: '2555',
  });

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  function updateSetting(key: string, value: string | boolean) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="page-container max-w-3xl">
      <div className="mb-8 flex items-center gap-3">
        <Settings className="h-8 w-8 text-primary-600" />
        <h1 className="text-2xl font-bold text-slate-900">Platform Settings</h1>
      </div>

      {saved && <Alert variant="success" className="mb-6">Settings saved successfully.</Alert>}

      <Card padding="lg" className="mb-6">
        <CardTitle>General</CardTitle>
        <CardDescription>Basic platform configuration</CardDescription>
        <div className="mt-6 space-y-4">
          <Input
            label="Platform Name"
            value={settings.platformName}
            onChange={(e) => updateSetting('platformName', e.target.value)}
          />
          <Input
            label="Support Email"
            type="email"
            value={settings.supportEmail}
            onChange={(e) => updateSetting('supportEmail', e.target.value)}
          />
          <div>
            <label className="form-label">Default Timezone</label>
            <select
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              value={settings.defaultTimezone}
              onChange={(e) => updateSetting('defaultTimezone', e.target.value)}
            >
              <option value="America/New_York">Eastern Time</option>
              <option value="America/Chicago">Central Time</option>
              <option value="America/Denver">Mountain Time</option>
              <option value="America/Los_Angeles">Pacific Time</option>
            </select>
          </div>
        </div>
      </Card>

      <Card padding="lg" className="mb-6">
        <CardTitle>Security</CardTitle>
        <CardDescription>Authentication and access controls</CardDescription>
        <div className="mt-6 space-y-4">
          <Input
            label="Session Timeout (minutes)"
            type="number"
            value={settings.sessionTimeout}
            onChange={(e) => updateSetting('sessionTimeout', e.target.value)}
          />
          <Input
            label="Max Login Attempts"
            type="number"
            value={settings.maxLoginAttempts}
            onChange={(e) => updateSetting('maxLoginAttempts', e.target.value)}
          />
          <label className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
            <span className="text-sm text-slate-700">Require MFA for admin accounts</span>
            <input
              type="checkbox"
              checked={settings.enableMfa}
              onChange={(e) => updateSetting('enableMfa', e.target.checked)}
              className="h-4 w-4 rounded text-primary-600"
            />
          </label>
        </div>
      </Card>

      <Card padding="lg" className="mb-6">
        <CardTitle>Integrations</CardTitle>
        <CardDescription>API and webhook configuration</CardDescription>
        <div className="mt-6 space-y-4">
          <Input
            label="API Rate Limit (req/min)"
            type="number"
            value={settings.apiRateLimit}
            onChange={(e) => updateSetting('apiRateLimit', e.target.value)}
          />
          <Input
            label="Webhook Retry Attempts"
            type="number"
            value={settings.webhookRetryAttempts}
            onChange={(e) => updateSetting('webhookRetryAttempts', e.target.value)}
          />
        </div>
      </Card>

      <Card padding="lg" className="mb-6">
        <CardTitle>Compliance</CardTitle>
        <CardDescription>Data retention and privacy settings</CardDescription>
        <div className="mt-6 space-y-4">
          <Input
            label="Data Retention Period (days)"
            type="number"
            value={settings.dataRetentionDays}
            onChange={(e) => updateSetting('dataRetentionDays', e.target.value)}
            hint="HIPAA requires minimum 6 years (2190 days) for medical records"
          />
          <label className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
            <span className="text-sm text-slate-700">Enable SMS notifications</span>
            <input
              type="checkbox"
              checked={settings.enableSmsNotifications}
              onChange={(e) => updateSetting('enableSmsNotifications', e.target.checked)}
              className="h-4 w-4 rounded text-primary-600"
            />
          </label>
          <label className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-3">
            <div>
              <span className="text-sm font-medium text-red-800">Maintenance Mode</span>
              <p className="text-xs text-red-600">Disables patient-facing features</p>
            </div>
            <input
              type="checkbox"
              checked={settings.maintenanceMode}
              onChange={(e) => updateSetting('maintenanceMode', e.target.checked)}
              className="h-4 w-4 rounded text-red-600"
            />
          </label>
        </div>
      </Card>

      <Button onClick={handleSave}>
        <Save className="h-4 w-4" />
        Save Settings
      </Button>
    </div>
  );
}
