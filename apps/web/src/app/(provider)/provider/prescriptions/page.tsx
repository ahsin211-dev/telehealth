'use client';

import { useState } from 'react';
import { Pill, Search } from 'lucide-react';
import { Card, CardTitle, Badge, Button, Input } from '@/components/ui';
import { formatDate } from '@/lib/utils';
import { statusToBadgeVariant } from '@/components/ui/Badge';

const prescriptions = [
  { id: 'rx1', patient: 'John D.', medication: 'Finasteride 1mg', status: 'pending_approval', date: '2026-06-27', pharmacy: 'Truepill' },
  { id: 'rx2', patient: 'Maria S.', medication: 'Semaglutide 0.25mg', status: 'approved', date: '2026-06-26', pharmacy: 'Capsule' },
  { id: 'rx3', patient: 'Alex R.', medication: 'Tretinoin 0.05%', status: 'submitted', date: '2026-06-25', pharmacy: 'Truepill' },
  { id: 'rx4', patient: 'Emily W.', medication: 'Estradiol 1mg', status: 'shipped', date: '2026-06-20', pharmacy: 'Alto' },
  { id: 'rx5', patient: 'David L.', medication: 'Sildenafil 50mg', status: 'delivered', date: '2026-06-15', pharmacy: 'Truepill' },
];

export default function PrescriptionsPage() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = prescriptions.filter((rx) => {
    const matchesSearch = rx.patient.toLowerCase().includes(search.toLowerCase()) ||
      rx.medication.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || rx.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="page-container">
      <h1 className="mb-8 text-2xl font-bold text-slate-900">Prescriptions</h1>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            className="pl-10"
            placeholder="Search patients or medications..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="pending_approval">Pending Approval</option>
          <option value="approved">Approved</option>
          <option value="submitted">Submitted</option>
          <option value="shipped">Shipped</option>
        </select>
      </div>

      <Card padding="none" className="overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Medication</th>
              <th>Pharmacy</th>
              <th>Status</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((rx) => (
              <tr key={rx.id}>
                <td className="font-medium">{rx.patient}</td>
                <td>
                  <div className="flex items-center gap-2">
                    <Pill className="h-4 w-4 text-primary-600" />
                    {rx.medication}
                  </div>
                </td>
                <td>{rx.pharmacy}</td>
                <td><Badge variant={statusToBadgeVariant(rx.status)}>{rx.status.replace('_', ' ')}</Badge></td>
                <td>{formatDate(rx.date)}</td>
                <td>
                  {rx.status === 'pending_approval' && (
                    <Button size="sm">Review</Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
