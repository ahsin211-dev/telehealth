'use client';

import { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { Card, Badge, Button, Input } from '@/components/ui';

const providers = [
  { id: 'PR-01', name: 'Dr. Sarah Chen', specialty: 'Dermatology', network: 'internal', status: 'active', patients: 142, consultations: 38 },
  { id: 'PR-02', name: 'Dr. Michael Park', specialty: 'Internal Medicine', network: 'mdi_health', status: 'active', patients: 98, consultations: 25 },
  { id: 'PR-03', name: 'Dr. Lisa Kim', specialty: 'Endocrinology', network: 'openloop', status: 'active', patients: 76, consultations: 19 },
  { id: 'PR-04', name: 'Dr. Robert Hayes', specialty: 'Psychiatry', network: 'wheel', status: 'inactive', patients: 0, consultations: 0 },
];

export default function AdminProvidersPage() {
  const [search, setSearch] = useState('');

  const filtered = providers.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.specialty.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="page-container">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Providers</h1>
        <Button size="sm">
          <Plus className="h-4 w-4" />
          Add Provider
        </Button>
      </div>

      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input className="pl-10" placeholder="Search providers..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <Card padding="none" className="overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Specialty</th>
              <th>Network</th>
              <th>Status</th>
              <th>Patients</th>
              <th>Queue</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id}>
                <td className="font-mono text-xs">{p.id}</td>
                <td className="font-medium">{p.name}</td>
                <td>{p.specialty}</td>
                <td><Badge variant="neutral">{p.network}</Badge></td>
                <td><Badge variant={p.status === 'active' ? 'success' : 'neutral'}>{p.status}</Badge></td>
                <td>{p.patients}</td>
                <td>{p.consultations}</td>
                <td><Button size="sm" variant="ghost">Manage</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
