'use client';

import { useState } from 'react';
import { Video, Plus, Calendar } from 'lucide-react';
import { Button, Card, CardTitle, Badge, Input, Alert } from '@/components/ui';
import { formatDateTime } from '@/lib/utils';

const appointments = [
  {
    id: '1',
    provider: 'Dr. Sarah Chen',
    specialty: 'Dermatology',
    scheduledAt: '2026-06-28T14:00:00Z',
    duration: 30,
    status: 'confirmed',
    type: 'video',
  },
  {
    id: '2',
    provider: 'Dr. Michael Park',
    specialty: 'Internal Medicine',
    scheduledAt: '2026-07-05T10:00:00Z',
    duration: 30,
    status: 'scheduled',
    type: 'video',
  },
  {
    id: '3',
    provider: 'Dr. Sarah Chen',
    specialty: 'Dermatology',
    scheduledAt: '2026-06-10T15:00:00Z',
    duration: 30,
    status: 'completed',
    type: 'video',
  },
];

export default function AppointmentsPage() {
  const [showBook, setShowBook] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [booked, setBooked] = useState(false);

  function handleBook() {
    if (!selectedDate || !selectedTime) return;
    setBooked(true);
    setShowBook(false);
  }

  return (
    <div className="page-container">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Appointments</h1>
          <p className="mt-1 text-slate-500">Schedule and manage your virtual consultations</p>
        </div>
        <Button onClick={() => setShowBook(true)}>
          <Plus className="h-4 w-4" />
          Book Appointment
        </Button>
      </div>

      {booked && (
        <Alert variant="success" className="mb-6" onDismiss={() => setBooked(false)}>
          Your appointment has been scheduled successfully.
        </Alert>
      )}

      {showBook && (
        <Card padding="lg" className="mb-6">
          <CardTitle>Book a Video Consultation</CardTitle>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input
              label="Preferred Date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
            <div>
              <label className="form-label">Available Times</label>
              <select
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
              >
                <option value="">Select a time</option>
                <option value="09:00">9:00 AM</option>
                <option value="10:00">10:00 AM</option>
                <option value="14:00">2:00 PM</option>
                <option value="15:00">3:00 PM</option>
              </select>
            </div>
          </div>
          <div className="mt-4 flex gap-3">
            <Button variant="outline" onClick={() => setShowBook(false)}>Cancel</Button>
            <Button onClick={handleBook} disabled={!selectedDate || !selectedTime}>Confirm Booking</Button>
          </div>
        </Card>
      )}

      <div className="space-y-4">
        {appointments.map((apt) => (
          <Card key={apt.id} padding="md">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100">
                  <Video className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{apt.provider}</p>
                  <p className="text-sm text-slate-500">{apt.specialty}</p>
                  <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                    <Calendar className="h-4 w-4" />
                    {formatDateTime(apt.scheduledAt)} · {apt.duration} min
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={apt.status === 'completed' ? 'neutral' : apt.status === 'confirmed' ? 'success' : 'warning'}>
                  {apt.status}
                </Badge>
                {apt.status === 'confirmed' && (
                  <Button size="sm">
                    <Video className="h-4 w-4" />
                    Join Call
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
