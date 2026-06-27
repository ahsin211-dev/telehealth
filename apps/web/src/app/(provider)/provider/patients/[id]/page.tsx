'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/lib/utils';
import { ArrowLeft } from 'lucide-react';

export default function ProviderPatientPage() {
  const params = useParams();
  const patientId = params.id as string;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/provider/queue">
          <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Patient record</h1>
          <p className="mt-1 text-surface-500">ID: {patientId}</p>
        </div>
      </div>

      <PageState load={() => api.getProviderPatient(patientId)}>
        {(patient) => (
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Demographics</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-surface-500">Name</span>
                  <span className="font-medium">{(patient.name as string) || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-surface-500">Date of birth</span>
                  <span>{patient.dateOfBirth ? formatDate(patient.dateOfBirth as string) : '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-surface-500">Status</span>
                  <Badge variant="info">{(patient.status as string) || 'active'}</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Clinical summary</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm text-surface-600">
                  {(patient.clinicalSummary as string) || 'No clinical summary available.'}
                </p>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader><CardTitle>Actions</CardTitle></CardHeader>
              <CardContent className="flex gap-3">
                <Link href={`/provider/consultations/new?patientId=${patientId}`}>
                  <Button>Start consultation</Button>
                </Link>
                <Button variant="outline">View intake</Button>
                <Button variant="outline">Prescribe</Button>
              </CardContent>
            </Card>
          </div>
        )}
      </PageState>
    </div>
  );
}
