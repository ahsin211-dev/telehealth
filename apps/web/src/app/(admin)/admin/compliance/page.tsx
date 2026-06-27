'use client';

import { useState } from 'react';
import { Search, Download, Shield } from 'lucide-react';
import { Card, CardTitle, Badge, Button, Input } from '@/components/ui';
import { formatDateTime } from '@/lib/utils';

const auditLogs = [
  { id: 'AUD-9001', action: 'phi_access', user: 'Dr. Chen', resource: 'patient/P-1001', ip: '192.168.1.45', timestamp: '2026-06-27T10:30:00Z', details: 'Viewed patient chart' },
  { id: 'AUD-9002', action: 'login', user: 'sarah.m@email.com', resource: 'auth', ip: '10.0.0.12', timestamp: '2026-06-27T10:15:00Z', details: 'Patient portal login' },
  { id: 'AUD-9003', action: 'consent_signed', user: 'maria.s@email.com', resource: 'consent/hipaa', ip: '10.0.0.88', timestamp: '2026-06-27T09:45:00Z', details: 'HIPAA authorization signed' },
  { id: 'AUD-9004', action: 'create', user: 'admin@careconnect.com', resource: 'provider/PR-05', ip: '192.168.1.1', timestamp: '2026-06-27T09:00:00Z', details: 'New provider account created' },
  { id: 'AUD-9005', action: 'export', user: 'admin@careconnect.com', resource: 'report/revenue', ip: '192.168.1.1', timestamp: '2026-06-26T16:00:00Z', details: 'Exported revenue report' },
  { id: 'AUD-9006', action: 'payment', user: 'system', resource: 'payment/PAY-4421', ip: '—', timestamp: '2026-06-26T14:30:00Z', details: 'Subscription payment processed' },
  { id: 'AUD-9007', action: 'phi_access', user: 'Dr. Park', resource: 'consultation/C-882', ip: '192.168.1.52', timestamp: '2026-06-26T11:00:00Z', details: 'Reviewed consultation notes' },
];

const actionColors: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'> = {
  phi_access: 'warning',
  login: 'info',
  logout: 'neutral',
  consent_signed: 'success',
  create: 'default',
  update: 'default',
  delete: 'danger',
  export: 'warning',
  payment: 'success',
  webhook: 'info',
};

export default function CompliancePage() {
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');

  const filtered = auditLogs.filter((log) => {
    const matchesSearch = log.user.toLowerCase().includes(search.toLowerCase()) ||
      log.resource.toLowerCase().includes(search.toLowerCase()) ||
      log.id.toLowerCase().includes(search.toLowerCase());
    const matchesAction = actionFilter === 'all' || log.action === actionFilter;
    return matchesSearch && matchesAction;
  });

  return (
    <div className="page-container">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Shield className="h-8 w-8 text-primary-600" />
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Compliance & Audit Logs</h1>
            <p className="text-slate-500">HIPAA-compliant activity tracking</p>
          </div>
        </div>
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4" />
          Export Logs
        </Button>
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input className="pl-10" placeholder="Search logs..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm" value={actionFilter} onChange={(e) => setActionFilter(e.target.value)}>
          <option value="all">All Actions</option>
          <option value="phi_access">PHI Access</option>
          <option value="login">Login</option>
          <option value="consent_signed">Consent Signed</option>
          <option value="export">Export</option>
          <option value="payment">Payment</option>
        </select>
      </div>

      <Card padding="none" className="overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Action</th>
              <th>User</th>
              <th>Resource</th>
              <th>IP Address</th>
              <th>Timestamp</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((log) => (
              <tr key={log.id}>
                <td className="font-mono text-xs">{log.id}</td>
                <td><Badge variant={actionColors[log.action] || 'neutral'}>{log.action.replace('_', ' ')}</Badge></td>
                <td className="font-medium">{log.user}</td>
                <td className="font-mono text-xs">{log.resource}</td>
                <td className="text-xs">{log.ip}</td>
                <td className="text-xs">{formatDateTime(log.timestamp)}</td>
                <td className="text-sm text-slate-500">{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
