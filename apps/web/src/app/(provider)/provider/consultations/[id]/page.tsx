'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Video, FileText, Pill, Check, X } from 'lucide-react';
import { Button, Card, CardTitle, Badge, Alert } from '@/components/ui';
import { formatDateTime } from '@/lib/utils';

export default function ConsultationPage() {
  const params = useParams();
  const [note, setNote] = useState({
    subjective: 'Patient reports gradual hair thinning over 2 years. No scalp irritation.',
    objective: 'Norwood II pattern observed. No signs of infection or inflammation.',
    assessment: 'Androgenetic alopecia, mild to moderate.',
    plan: 'Start finasteride 1mg daily. Follow up in 3 months.',
  });
  const [decision, setDecision] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [isSaving, setIsSaving] = useState(false);

  function handleSave() {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 800);
  }

  return (
    <div className="page-container">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Consultation Review</h1>
          <p className="text-slate-500">ID: {params.id as string} · John D. · Submitted {formatDateTime('2026-06-27T08:30:00Z')}</p>
        </div>
        <Badge variant="warning">assigned</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card padding="md">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Intake Summary
            </CardTitle>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 text-sm">
              <div><span className="text-slate-500">Chief Complaint:</span> Hair loss</div>
              <div><span className="text-slate-500">Duration:</span> 2 years</div>
              <div><span className="text-slate-500">Current Meds:</span> Multivitamin</div>
              <div><span className="text-slate-500">Allergies:</span> Penicillin</div>
            </div>
          </Card>

          <Card padding="md">
            <CardTitle>SOAP Note</CardTitle>
            <div className="mt-4 space-y-4">
              {(['subjective', 'objective', 'assessment', 'plan'] as const).map((field) => (
                <div key={field}>
                  <label className="form-label capitalize">{field}</label>
                  <textarea
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm min-h-[80px]"
                    value={note[field]}
                    onChange={(e) => setNote({ ...note, [field]: e.target.value })}
                  />
                </div>
              ))}
            </div>
            <Button className="mt-4" onClick={handleSave} isLoading={isSaving}>Save Note</Button>
          </Card>

          <Card padding="md">
            <CardTitle className="flex items-center gap-2">
              <Pill className="h-5 w-5" />
              Prescription
            </CardTitle>
            <div className="mt-4 rounded-lg border border-slate-200 p-4">
              <p className="font-medium">Finasteride 1mg</p>
              <p className="text-sm text-slate-500">Take 1 tablet daily · 90-day supply</p>
              <p className="mt-2 text-sm text-slate-500">Pharmacy: Truepill</p>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card padding="md">
            <CardTitle>Actions</CardTitle>
            <div className="mt-4 space-y-3">
              <Button className="w-full">
                <Video className="h-4 w-4" />
                Start Video Call
              </Button>
              <Button variant="outline" className="w-full">Request More Info</Button>
            </div>
          </Card>

          <Card padding="md">
            <CardTitle>Decision</CardTitle>
            {decision === 'pending' ? (
              <div className="mt-4 space-y-3">
                <Button className="w-full" variant="primary" onClick={() => setDecision('approved')}>
                  <Check className="h-4 w-4" />
                  Approve & Prescribe
                </Button>
                <Button className="w-full" variant="danger" onClick={() => setDecision('rejected')}>
                  <X className="h-4 w-4" />
                  Reject Consultation
                </Button>
              </div>
            ) : (
              <Alert variant={decision === 'approved' ? 'success' : 'error'} className="mt-4">
                Consultation {decision}.
              </Alert>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
