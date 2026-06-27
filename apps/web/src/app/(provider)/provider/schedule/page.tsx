'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button, Card, CardTitle, Badge } from '@/components/ui';

const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const appointments = [
  { date: '2026-06-27', time: '09:00', patient: 'Sarah M.', type: 'Follow-up', status: 'confirmed' },
  { date: '2026-06-27', time: '10:30', patient: 'James T.', type: 'Initial', status: 'confirmed' },
  { date: '2026-06-27', time: '14:00', patient: 'Lisa K.', type: 'Review', status: 'scheduled' },
  { date: '2026-06-28', time: '11:00', patient: 'Tom B.', type: 'Follow-up', status: 'scheduled' },
];

function getWeekDates(baseDate: Date) {
  const start = new Date(baseDate);
  start.setDate(start.getDate() - start.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

export default function SchedulePage() {
  const [currentWeek, setCurrentWeek] = useState(new Date('2026-06-27'));
  const weekDates = getWeekDates(currentWeek);

  return (
    <div className="page-container">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Schedule</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => {
            const d = new Date(currentWeek);
            d.setDate(d.getDate() - 7);
            setCurrentWeek(d);
          }}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium text-slate-700 min-w-[200px] text-center">
            {weekDates[0].toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} –{' '}
            {weekDates[6].toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
          <Button variant="outline" size="sm" onClick={() => {
            const d = new Date(currentWeek);
            d.setDate(d.getDate() + 7);
            setCurrentWeek(d);
          }}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button size="sm">
            <Plus className="h-4 w-4" />
            Block Time
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-7">
        {weekDates.map((date, i) => {
          const dateStr = date.toISOString().split('T')[0];
          const dayAppts = appointments.filter((a) => a.date === dateStr);
          const isToday = dateStr === '2026-06-27';

          return (
            <Card key={dateStr} padding="sm" className={isToday ? 'ring-2 ring-primary-500' : ''}>
              <div className="text-center mb-3">
                <p className="text-xs text-slate-500">{days[i]}</p>
                <p className={`text-lg font-bold ${isToday ? 'text-primary-600' : 'text-slate-900'}`}>
                  {date.getDate()}
                </p>
              </div>
              <div className="space-y-2">
                {dayAppts.map((apt) => (
                  <div key={`${apt.date}-${apt.time}`} className="rounded-lg bg-primary-50 p-2 text-xs">
                    <p className="font-medium text-primary-800">{apt.time}</p>
                    <p className="text-primary-700">{apt.patient}</p>
                    <Badge variant="neutral" className="mt-1 text-[10px]">{apt.type}</Badge>
                  </div>
                ))}
                {dayAppts.length === 0 && (
                  <p className="text-center text-xs text-slate-400 py-4">No appointments</p>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <Card padding="md" className="mt-8">
        <CardTitle>Upcoming Appointments</CardTitle>
        <table className="data-table mt-4">
          <thead>
            <tr>
              <th>Date</th>
              <th>Time</th>
              <th>Patient</th>
              <th>Type</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((apt) => (
              <tr key={`${apt.date}-${apt.time}`}>
                <td>{apt.date}</td>
                <td>{apt.time}</td>
                <td className="font-medium">{apt.patient}</td>
                <td>{apt.type}</td>
                <td><Badge variant={apt.status === 'confirmed' ? 'success' : 'warning'}>{apt.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
