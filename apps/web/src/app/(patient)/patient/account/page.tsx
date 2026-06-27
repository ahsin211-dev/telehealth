'use client';

import { useState } from 'react';
import { User, Lock, Bell, Shield } from 'lucide-react';
import { Button, Input, Card, CardTitle, Alert } from '@/components/ui';
import { useAuth } from '@/lib/auth';

export default function AccountPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: '(555) 123-4567',
  });
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [saved, setSaved] = useState(false);
  const [notifications, setNotifications] = useState({
    email: true,
    sms: true,
    appointments: true,
    marketing: false,
  });

  function handleSaveProfile() {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="page-container max-w-2xl">
      <h1 className="mb-8 text-2xl font-bold text-slate-900">Account Settings</h1>

      {saved && (
        <Alert variant="success" className="mb-6">Your changes have been saved.</Alert>
      )}

      <Card padding="lg" className="mb-6">
        <div className="flex items-center gap-3 mb-6">
          <User className="h-5 w-5 text-primary-600" />
          <CardTitle>Profile Information</CardTitle>
        </div>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="First Name"
              value={profile.firstName}
              onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
            />
            <Input
              label="Last Name"
              value={profile.lastName}
              onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
            />
          </div>
          <Input
            label="Email"
            type="email"
            value={profile.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
          />
          <Input
            label="Phone"
            type="tel"
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
          />
          <Button onClick={handleSaveProfile}>Save Profile</Button>
        </div>
      </Card>

      <Card padding="lg" className="mb-6">
        <div className="flex items-center gap-3 mb-6">
          <Lock className="h-5 w-5 text-primary-600" />
          <CardTitle>Change Password</CardTitle>
        </div>
        <div className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            value={passwords.current}
            onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
          />
          <Input
            label="New Password"
            type="password"
            value={passwords.new}
            onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
          />
          <Input
            label="Confirm New Password"
            type="password"
            value={passwords.confirm}
            onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
          />
          <Button variant="outline">Update Password</Button>
        </div>
      </Card>

      <Card padding="lg" className="mb-6">
        <div className="flex items-center gap-3 mb-6">
          <Bell className="h-5 w-5 text-primary-600" />
          <CardTitle>Notification Preferences</CardTitle>
        </div>
        <div className="space-y-4">
          {[
            { key: 'email', label: 'Email notifications' },
            { key: 'sms', label: 'SMS notifications' },
            { key: 'appointments', label: 'Appointment reminders' },
            { key: 'marketing', label: 'Marketing communications' },
          ].map((item) => (
            <label key={item.key} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
              <span className="text-sm text-slate-700">{item.label}</span>
              <input
                type="checkbox"
                checked={notifications[item.key as keyof typeof notifications]}
                onChange={(e) => setNotifications({ ...notifications, [item.key]: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-primary-600"
              />
            </label>
          ))}
        </div>
      </Card>

      <Card padding="lg">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="h-5 w-5 text-primary-600" />
          <CardTitle>Privacy & Security</CardTitle>
        </div>
        <p className="text-sm text-slate-600">
          Your data is protected under HIPAA regulations. You can request a copy of your medical
          records or account deletion by contacting our support team.
        </p>
        <Button variant="outline" className="mt-4">Request Data Export</Button>
      </Card>
    </div>
  );
}
