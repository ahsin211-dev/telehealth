'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { Card, Badge, Button, Input } from '@/components/ui';
import { formatDate } from '@/lib/utils';
import { statusToBadgeVariant } from '@/components/ui/Badge';

const orders = [
  { id: 'ORD-1042', patient: 'Sarah M.', medication: 'Finasteride 1mg', pharmacy: 'Truepill', status: 'shipped', amount: 45.00, date: '2026-06-25' },
  { id: 'ORD-1041', patient: 'James T.', medication: 'Semaglutide 0.25mg', pharmacy: 'Capsule', status: 'processing', amount: 299.00, date: '2026-06-26' },
  { id: 'ORD-1040', patient: 'Maria S.', medication: 'Minoxidil 5%', pharmacy: 'Truepill', status: 'delivered', amount: 32.00, date: '2026-06-20' },
  { id: 'ORD-1039', patient: 'Alex R.', medication: 'Tretinoin 0.05%', pharmacy: 'Alto', status: 'failed', amount: 28.00, date: '2026-06-22' },
];

export default function AdminOrdersPage() {
  const [search, setSearch] = useState('');

  const filtered = orders.filter((o) =>
    o.id.toLowerCase().includes(search.toLowerCase()) ||
    o.patient.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="page-container">
      <h1 className="mb-8 text-2xl font-bold text-slate-900">Orders</h1>

      <div className="mb-6 relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input className="pl-10" placeholder="Search orders..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <Card padding="none" className="overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Patient</th>
              <th>Medication</th>
              <th>Pharmacy</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o.id}>
                <td className="font-mono text-xs">{o.id}</td>
                <td>{o.patient}</td>
                <td>{o.medication}</td>
                <td>{o.pharmacy}</td>
                <td>${o.amount.toFixed(2)}</td>
                <td><Badge variant={statusToBadgeVariant(o.status)}>{o.status}</Badge></td>
                <td>{formatDate(o.date)}</td>
                <td><Button size="sm" variant="ghost">Details</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
