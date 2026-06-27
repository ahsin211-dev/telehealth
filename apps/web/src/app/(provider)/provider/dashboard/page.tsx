'use client';

import Link from 'next/link';
import { Users, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import { Card, CardTitle, Badge, Button } from '@/components/ui';

const stats = [
  { label: 'Queue Size', value: '7', icon: Users, color: 'text-accent-600' },
  { label: 'Avg Wait Time', value: '12 min', icon: Clock, color: 'text-primary-600' },
  { label: 'Completed Today', value: '14', icon: CheckCircle, color: 'text-emerald-600' },
  { label: 'Pending Reviews', value: '3', icon: AlertTriangle, color: 'text-amber-600' },
];

const recentConsultations = [
  { id: 'c1', patient: 'John D.', condition: 'Hair loss', status: 'in_progress', wait: '5 min' },
  { id: 'c2', patient: 'Maria S.', condition: 'Weight management', status: 'assigned', wait: '18 min' },
  { id: 'c3', patient: 'Alex R.', condition: 'Skin care', status: 'awaiting_review', wait: '—' },
];

export default function ProviderDashboardPage() {
  return (
    <div className="page-container">
      <h1 className="mb-8 text-2xl font-bold text-slate-900">Provider Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {stats.map((stat) => (
          <Card key={stat.label} padding="md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{stat.label}</p>
                <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              </div>
              <stat.icon className={`h-8 w-8 ${stat.color}`} />
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card padding="md">
          <div className="flex items-center justify-between mb-4">
            <CardTitle>Active Consultations</CardTitle>
            <Link href="/provider/queue">
              <Button size="sm" variant="outline">View Queue</Button>
            </Link>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Condition</th>
                <th>Status</th>
                <th>Wait</th>
              </tr>
            </thead>
            <tbody>
              {recentConsultations.map((c) => (
                <tr key={c.id}>
                  <td>
                    <Link href={`/provider/consultations/${c.id}`} className="font-medium text-accent-600 hover:underline">
                      {c.patient}
                    </Link>
                  </td>
                  <td>{c.condition}</td>
                  <td><Badge variant="warning">{c.status.replace('_', ' ')}</Badge></td>
                  <td>{c.wait}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card padding="md">
          <CardTitle>Today&apos;s Schedule</CardTitle>
          <div className="mt-4 space-y-3">
            {[
              { time: '9:00 AM', patient: 'Sarah M.', type: 'Follow-up' },
              { time: '10:30 AM', patient: 'James T.', type: 'Initial consult' },
              { time: '2:00 PM', patient: 'Lisa K.', type: 'Prescription review' },
            ].map((apt) => (
              <div key={apt.time} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                <div>
                  <p className="font-medium text-slate-900">{apt.patient}</p>
                  <p className="text-sm text-slate-500">{apt.type}</p>
                </div>
                <span className="text-sm font-medium text-primary-600">{apt.time}</span>
              </div>
            ))}
          </div>
          <Link href="/provider/schedule" className="mt-4 block">
            <Button variant="ghost" size="sm" className="w-full">View Full Schedule</Button>
          </Link>
        </Card>
      </div>
    </div>
  );
}
