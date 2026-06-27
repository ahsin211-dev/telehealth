'use client';

import Link from 'next/link';
import { ArrowUpDown, Filter } from 'lucide-react';
import { Card, CardTitle, Badge, Button } from '@/components/ui';
import { formatDateTime } from '@/lib/utils';
import { statusToBadgeVariant } from '@/components/ui/Badge';

const queue = [
  { id: 'c1', patient: 'John D.', age: 34, condition: 'Male pattern baldness', priority: 'normal', status: 'assigned', submittedAt: '2026-06-27T08:30:00Z', waitMinutes: 45 },
  { id: 'c2', patient: 'Maria S.', age: 28, condition: 'Weight management', priority: 'high', status: 'pending', submittedAt: '2026-06-27T09:15:00Z', waitMinutes: 30 },
  { id: 'c3', patient: 'Alex R.', age: 41, condition: 'Acne treatment', priority: 'normal', status: 'pending', submittedAt: '2026-06-27T09:45:00Z', waitMinutes: 15 },
  { id: 'c4', patient: 'Emily W.', age: 52, condition: 'Hormone therapy', priority: 'urgent', status: 'pending', submittedAt: '2026-06-27T10:00:00Z', waitMinutes: 5 },
  { id: 'c5', patient: 'David L.', age: 37, condition: 'ED consultation', priority: 'normal', status: 'in_progress', submittedAt: '2026-06-27T07:00:00Z', waitMinutes: 0 },
];

export default function QueuePage() {
  return (
    <div className="page-container">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Consultation Queue</h1>
          <p className="mt-1 text-slate-500">{queue.length} patients waiting for review</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4" />
            Filter
          </Button>
          <Button variant="outline" size="sm">
            <ArrowUpDown className="h-4 w-4" />
            Sort by Wait
          </Button>
        </div>
      </div>

      <Card padding="none" className="overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Condition</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Submitted</th>
              <th>Wait</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {queue.map((item) => (
              <tr key={item.id}>
                <td>
                  <div>
                    <Link href={`/provider/patients/p${item.id}`} className="font-medium text-accent-600 hover:underline">
                      {item.patient}
                    </Link>
                    <p className="text-xs text-slate-400">Age {item.age}</p>
                  </div>
                </td>
                <td>{item.condition}</td>
                <td>
                  <Badge variant={item.priority === 'urgent' ? 'danger' : item.priority === 'high' ? 'warning' : 'neutral'}>
                    {item.priority}
                  </Badge>
                </td>
                <td><Badge variant={statusToBadgeVariant(item.status)}>{item.status.replace('_', ' ')}</Badge></td>
                <td>{formatDateTime(item.submittedAt)}</td>
                <td>{item.waitMinutes > 0 ? `${item.waitMinutes} min` : '—'}</td>
                <td>
                  <Link href={`/provider/consultations/${item.id}`}>
                    <Button size="sm">
                      {item.status === 'in_progress' ? 'Continue' : 'Review'}
                    </Button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
