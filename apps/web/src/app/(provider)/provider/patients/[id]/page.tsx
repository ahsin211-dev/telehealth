'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { User, Pill, FileText, AlertCircle } from 'lucide-react';
import { Card, CardTitle, Badge, Button, Alert } from '@/components/ui';
import { formatDate } from '@/lib/utils';

const patientData = {
  id: 'p-c1',
  name: 'John D.',
  age: 34,
  dob: '1992-03-15',
  email: 'john.d@example.com',
  phone: '(555) 234-5678',
  status: 'active',
  allergies: ['Penicillin'],
  medications: ['Multivitamin'],
  conditions: ['Male pattern baldness'],
};

const vitals = [
  { label: 'Height', value: '5\'10"' },
  { label: 'Weight', value: '175 lbs' },
  { label: 'BMI', value: '25.1' },
  { label: 'Blood Pressure', value: '120/80' },
];

const notes = [
  { date: '2026-06-10', provider: 'Dr. Chen', note: 'Initial consultation completed. Started finasteride 1mg daily.' },
  { date: '2026-05-15', provider: 'Dr. Park', note: 'Follow-up: Patient reports mild side effects, dose maintained.' },
];

export default function PatientChartPage() {
  const params = useParams();
  const [activeTab, setActiveTab] = useState<'overview' | 'notes' | 'prescriptions'>('overview');

  return (
    <div className="page-container">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent-100">
            <User className="h-7 w-7 text-accent-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{patientData.name}</h1>
            <p className="text-slate-500">Patient ID: {params.id as string} · DOB: {formatDate(patientData.dob)}</p>
          </div>
        </div>
        <Badge variant="success">{patientData.status}</Badge>
      </div>

      {patientData.allergies.length > 0 && (
        <Alert variant="warning" title="Allergies" className="mb-6">
          {patientData.allergies.join(', ')}
        </Alert>
      )}

      <div className="mb-6 flex gap-2 border-b border-slate-200">
        {(['overview', 'notes', 'prescriptions'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium capitalize border-b-2 -mb-px ${
              activeTab === tab ? 'border-accent-600 text-accent-600' : 'border-transparent text-slate-500'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card padding="md">
            <CardTitle>Contact Information</CardTitle>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Email</dt><dd>{patientData.email}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Phone</dt><dd>{patientData.phone}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Age</dt><dd>{patientData.age}</dd></div>
            </dl>
          </Card>

          <Card padding="md">
            <CardTitle>Vitals</CardTitle>
            <div className="mt-4 grid grid-cols-2 gap-4">
              {vitals.map((v) => (
                <div key={v.label} className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">{v.label}</p>
                  <p className="font-semibold text-slate-900">{v.value}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card padding="md">
            <CardTitle>Current Medications</CardTitle>
            <ul className="mt-4 space-y-2">
              {patientData.medications.map((m) => (
                <li key={m} className="flex items-center gap-2 text-sm">
                  <Pill className="h-4 w-4 text-primary-600" />
                  {m}
                </li>
              ))}
            </ul>
          </Card>

          <Card padding="md">
            <CardTitle>Conditions</CardTitle>
            <ul className="mt-4 space-y-2">
              {patientData.conditions.map((c) => (
                <li key={c} className="flex items-center gap-2 text-sm">
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  {c}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      {activeTab === 'notes' && (
        <div className="space-y-4">
          {notes.map((n) => (
            <Card key={n.date} padding="md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-slate-400" />
                  <span className="font-medium">{n.provider}</span>
                </div>
                <span className="text-sm text-slate-500">{formatDate(n.date)}</span>
              </div>
              <p className="mt-3 text-sm text-slate-700">{n.note}</p>
            </Card>
          ))}
          <Button variant="outline">Add Clinical Note</Button>
        </div>
      )}

      {activeTab === 'prescriptions' && (
        <Card padding="md">
          <table className="data-table">
            <thead>
              <tr>
                <th>Medication</th>
                <th>Dosage</th>
                <th>Status</th>
                <th>Prescribed</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Finasteride</td>
                <td>1mg daily</td>
                <td><Badge variant="success">active</Badge></td>
                <td>{formatDate('2026-06-10')}</td>
              </tr>
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
