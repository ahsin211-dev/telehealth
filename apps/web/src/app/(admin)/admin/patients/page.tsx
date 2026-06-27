'use client';

import { useState } from 'react';
import { Search, Download } from 'lucide-react';
import { Card, Badge, Button, Input } from '@/components/ui';
import { formatDate } from '@/lib/utils';
import { statusToBadgeVariant } from '@/components/ui/Badge';

const patients = [
  { id: 'P-1001', name: 'Sarah Mitchell', email: 'sarah.m@email.com', status: 'active', registered: '2026-01-15', provider: 'Dr. Chen' },
  { id: 'P-1002', name: 'James Thompson', email: 'james.t@email.com', status: 'active', registered: '2026-02-20', provider: 'Dr. Park' },
  { id: 'P-1003', name: 'Maria Santos', email: 'maria.s@email.com', status: 'onboarding', registered: '2026-06-25', provider: '—' },
  { id: 'P-1004', name: 'Alex Rivera', email: 'alex.r@email.com', status: 'suspended', registered: '2025-11-10', provider: 'Dr. Chen' },
  { id: 'P-1005', name: 'Emily Watson', email: 'emily.w@email.com', status: 'active', registered: '2026-03-08', provider: 'Dr. Park' },
];

export default function AdminPatientsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = patients.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="page-container">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Patients</h1>
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input className="pl-10" placeholder="Search patients..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="onboarding">Onboarding</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      <Card padding="none" className="overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Status</th>
              <th>Provider</th>
              <th>Registered</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id}>
                <td className="font-mono text-xs">{p.id}</td>
                <td className="font-medium">{p.name}</td>
                <td>{p.email}</td>
                <td><Badge variant={statusToBadgeVariant(p.status)}>{p.status}</Badge></td>
                <td>{p.provider}</td>
                <td>{formatDate(p.registered)}</td>
                <td><Button size="sm" variant="ghost">View</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
