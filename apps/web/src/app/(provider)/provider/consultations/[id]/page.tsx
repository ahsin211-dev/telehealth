'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { clinicalNoteSchema } from '@telehealth/shared';
import { api, ApiError } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { ArrowLeft } from 'lucide-react';

export default function ConsultationPage() {
  const params = useParams();
  const consultationId = params.id as string;
  const [noteContent, setNoteContent] = useState('');
  const [noteType, setNoteType] = useState<'soap' | 'progress' | 'assessment'>('soap');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveNote = async () => {
    setError(null);
    const result = clinicalNoteSchema.safeParse({
      consultationId,
      content: noteContent,
      noteType,
    });
    if (!result.success) {
      setError('Please enter a clinical note.');
      return;
    }

    setIsSaving(true);
    try {
      await api.post('/providers/consultations/notes', result.data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save note.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/provider/queue">
          <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Consultation</h1>
          <p className="mt-1 text-surface-500">ID: {consultationId}</p>
        </div>
      </div>

      <PageState load={() => api.getConsultation(consultationId)}>
        {(consultation) => (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Consultation details</CardTitle>
                    <Badge variant="info">{(consultation.status as string) || 'in_review'}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-surface-500">Patient</span>
                    <span className="font-medium">{(consultation.patientName as string) || '—'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-surface-500">Chief complaint</span>
                    <span>{(consultation.chiefComplaint as string) || '—'}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>Clinical note</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  {error && <Alert variant="error">{error}</Alert>}
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-surface-700">Note type</label>
                    <select
                      className="block w-full rounded-lg border border-surface-300 px-3 py-2 text-sm"
                      value={noteType}
                      onChange={(e) => setNoteType(e.target.value as typeof noteType)}
                    >
                      <option value="soap">SOAP</option>
                      <option value="progress">Progress</option>
                      <option value="assessment">Assessment</option>
                    </select>
                  </div>
                  <textarea
                    className="block w-full rounded-lg border border-surface-300 px-3 py-2 text-sm"
                    rows={8}
                    placeholder="Enter clinical notes..."
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                  />
                  <div className="flex gap-3">
                    <Button onClick={handleSaveNote} isLoading={isSaving}>Save note</Button>
                    <Button variant="outline">Approve</Button>
                    <Button variant="danger">Reject</Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader><CardTitle>Patient history</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm text-surface-600">
                  {(consultation.patientHistory as string) || 'No prior history on file.'}
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </PageState>
    </div>
  );
}
