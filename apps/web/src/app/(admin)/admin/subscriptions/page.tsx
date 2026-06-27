'use client';

import { useState } from 'react';
import { Card, Badge, Button } from '@/components/ui';
import { formatCurrency, formatDate } from '@/lib/utils';
import { statusToBadgeVariant } from '@/components/ui/Badge';

const subscriptions = [
  { id: 'SUB-501', patient: 'Sarah M.', plan: 'Complete Care', status: 'active', mrr: 99, startDate: '2026-01-15', nextBilling: '2026-07-15' },
  { id: 'SUB-502', patient: 'James T.', plan: 'Family', status: 'active', mrr: 179, startDate: '2026-02-01', nextBilling: '2026-07-01' },
  { id: 'SUB-503', patient: 'Maria S.', plan: 'Essential', status: 'trialing', mrr: 49, startDate: '2026-06-20', nextBilling: '2026-07-20' },
  { id: 'SUB-504', patient: 'Alex R.', plan: 'Complete Care', status: 'past_due', mrr: 99, startDate: '2025-08-10', nextBilling: '2026-06-10' },
  { id: 'SUB-505', patient: 'Emily W.', plan: 'Essential', status: 'cancelled', mrr: 0, startDate: '2025-12-01', nextBilling: '—' },
];

export default function AdminSubscriptionsPage() {
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all' ? subscriptions : subscriptions.filter((s) => s.status === filter);
  const totalMrr = subscriptions.filter((s) => s.status === 'active' || s.status === 'trialing').reduce((sum, s) => sum + s.mrr, 0);

  return (
    <div className="page-container">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Subscriptions</h1>
          <p className="text-slate-500">Total MRR: {formatCurrency(totalMrr)}</p>
        </div>
        <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="trialing">Trialing</option>
          <option value="past_due">Past Due</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <Card padding="none" className="overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Patient</th>
              <th>Plan</th>
              <th>Status</th>
              <th>MRR</th>
              <th>Start Date</th>
              <th>Next Billing</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id}>
                <td className="font-mono text-xs">{s.id}</td>
                <td className="font-medium">{s.patient}</td>
                <td>{s.plan}</td>
                <td><Badge variant={statusToBadgeVariant(s.status)}>{s.status.replace('_', ' ')}</Badge></td>
                <td>{formatCurrency(s.mrr)}</td>
                <td>{formatDate(s.startDate)}</td>
                <td>{s.nextBilling === '—' ? '—' : formatDate(s.nextBilling)}</td>
                <td><Button size="sm" variant="ghost">Manage</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
