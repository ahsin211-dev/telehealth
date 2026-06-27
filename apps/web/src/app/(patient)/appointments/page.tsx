'use client';

import { useState } from 'react';
import { createAppointmentSchema } from '@telehealth/shared';
import { api, ApiError } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableEmpty } from '@/components/ui/Table';
import { formatDateTime, asArray } from '@/lib/utils';
import { Plus } from 'lucide-react';

interface Appointment {
  id: string;
  scheduledAt: string;
  type: string;
  status: string;
  providerName?: string;
}

export default function AppointmentsPage() {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ scheduledAt: '', type: 'video', notes: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleBook = async () => {
    setApiError(null);
    const result = createAppointmentSchema.safeParse({
      ...form,
      scheduledAt: new Date(form.scheduledAt).toISOString(),
    });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((e) => {
        if (e.path[0]) fieldErrors[e.path[0] as string] = e.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await api.createAppointment(result.data);
      setShowModal(false);
      setForm({ scheduledAt: '', type: 'video', notes: '' });
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setApiError(err instanceof ApiError ? err.message : 'Failed to book appointment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Appointments</h1>
          <p className="mt-1 text-surface-500">View and schedule your consultations.</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="h-4 w-4" />
          Book appointment
        </Button>
      </div>

      <PageState key={refreshKey} load={() => api.getAppointments()}>
        {(appointments) => (
          <Card>
            <CardHeader><CardTitle>Your appointments</CardTitle></CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & time</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {asArray<Appointment>(appointments).length === 0 ? (
                    <TableEmpty message="No appointments scheduled" />
                  ) : (
                    asArray<Appointment>(appointments).map((apt) => (
                      <TableRow key={apt.id}>
                        <TableCell>{formatDateTime(apt.scheduledAt)}</TableCell>
                        <TableCell className="capitalize">{apt.type}</TableCell>
                        <TableCell>{apt.providerName || '—'}</TableCell>
                        <TableCell><Badge variant="info">{apt.status}</Badge></TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </PageState>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Book appointment">
        {apiError && <Alert variant="error" className="mb-4">{apiError}</Alert>}
        <div className="space-y-4">
          <Input
            label="Date & time"
            type="datetime-local"
            value={form.scheduledAt}
            onChange={(e) => setForm((f) => ({ ...f, scheduledAt: e.target.value }))}
            error={errors.scheduledAt}
          />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-surface-700">Consultation type</label>
            <select
              className="block w-full rounded-lg border border-surface-300 px-3 py-2 text-sm"
              value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
            >
              <option value="video">Video</option>
              <option value="phone">Phone</option>
              <option value="async">Async messaging</option>
            </select>
          </div>
          <Input
            label="Notes (optional)"
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          />
          <Button onClick={handleBook} isLoading={isSubmitting} className="w-full">
            Confirm booking
          </Button>
        </div>
      </Modal>
    </div>
  );
}
