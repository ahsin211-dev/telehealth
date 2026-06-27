'use client';

import { useState } from 'react';
import { Webhook, RefreshCw, CheckCircle, XCircle } from 'lucide-react';
import { Card, CardTitle, Badge, Button, Alert } from '@/components/ui';
import { formatDateTime } from '@/lib/utils';

const integrations = [
  { id: 'INT-01', name: 'Stripe Payments', type: 'payment', status: 'active', lastSync: '2026-06-27T10:00:00Z', events: 1245 },
  { id: 'INT-02', name: 'Truepill Pharmacy', type: 'pharmacy', status: 'active', lastSync: '2026-06-27T09:45:00Z', events: 892 },
  { id: 'INT-03', name: 'MDI Health', type: 'provider_network', status: 'active', lastSync: '2026-06-27T08:30:00Z', events: 156 },
  { id: 'INT-04', name: 'OpenLoop', type: 'provider_network', status: 'inactive', lastSync: '2026-06-15T12:00:00Z', events: 0 },
];

const webhookLogs = [
  { id: 'WH-5001', source: 'stripe', event: 'payment_intent.succeeded', status: 'success', timestamp: '2026-06-27T10:30:00Z', payload: '{"id":"pi_abc123","amount":9900}' },
  { id: 'WH-5002', source: 'truepill', event: 'order.shipped', status: 'success', timestamp: '2026-06-27T10:15:00Z', payload: '{"order_id":"ORD-1042","tracking":"1Z999..."}' },
  { id: 'WH-5003', source: 'truepill', event: 'order.failed', status: 'failed', timestamp: '2026-06-27T09:50:00Z', payload: '{"order_id":"ORD-1039","error":"inventory_unavailable"}' },
  { id: 'WH-5004', source: 'stripe', event: 'customer.subscription.updated', status: 'success', timestamp: '2026-06-27T09:30:00Z', payload: '{"id":"sub_xyz","status":"active"}' },
  { id: 'WH-5005', source: 'mdi_health', event: 'consultation.completed', status: 'success', timestamp: '2026-06-27T08:45:00Z', payload: '{"consultation_id":"C-882","provider_id":"PR-02"}' },
  { id: 'WH-5006', source: 'truepill', event: 'order.received', status: 'failed', timestamp: '2026-06-27T08:30:00Z', payload: '{"error":"timeout","retry_count":3}' },
];

export default function IntegrationsPage() {
  const [selectedLog, setSelectedLog] = useState(webhookLogs[0]);
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredLogs = statusFilter === 'all'
    ? webhookLogs
    : webhookLogs.filter((l) => l.status === statusFilter);

  return (
    <div className="page-container">
      <h1 className="mb-8 text-2xl font-bold text-slate-900">Integrations & Webhooks</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {integrations.map((int) => (
          <Card key={int.id} padding="md">
            <div className="flex items-start justify-between">
              <Webhook className="h-5 w-5 text-primary-600" />
              <Badge variant={int.status === 'active' ? 'success' : 'neutral'}>{int.status}</Badge>
            </div>
            <h3 className="mt-3 font-semibold text-slate-900">{int.name}</h3>
            <p className="text-xs text-slate-500">{int.type.replace('_', ' ')}</p>
            <dl className="mt-3 space-y-1 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-500">Events (30d)</dt>
                <dd className="font-medium">{int.events}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Last Sync</dt>
                <dd>{formatDateTime(int.lastSync)}</dd>
              </div>
            </dl>
            <Button variant="outline" size="sm" className="mt-3 w-full">
              <RefreshCw className="h-3 w-3" />
              Sync Now
            </Button>
          </Card>
        ))}
      </div>

      <Alert variant="warning" className="mb-6">
        2 webhook failures detected in the last hour. Review failed events below.
      </Alert>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card padding="none" className="lg:col-span-1 overflow-hidden">
          <div className="border-b border-slate-200 p-4 flex items-center justify-between">
            <CardTitle>Webhook Logs</CardTitle>
            <select className="text-xs rounded border border-slate-300 px-2 py-1" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
            </select>
          </div>
          <div className="max-h-[400px] overflow-y-auto">
            {filteredLogs.map((log) => (
              <button
                key={log.id}
                onClick={() => setSelectedLog(log)}
                className={`w-full border-b border-slate-100 p-3 text-left hover:bg-slate-50 ${selectedLog.id === log.id ? 'bg-primary-50' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs">{log.id}</span>
                  {log.status === 'success' ? (
                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500" />
                  )}
                </div>
                <p className="mt-1 text-sm font-medium">{log.event}</p>
                <p className="text-xs text-slate-500">{log.source} · {formatDateTime(log.timestamp)}</p>
              </button>
            ))}
          </div>
        </Card>

        <Card padding="md" className="lg:col-span-2">
          <CardTitle>Event Details</CardTitle>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Event ID</dt>
              <dd className="font-mono">{selectedLog.id}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Source</dt>
              <dd><Badge variant="neutral">{selectedLog.source}</Badge></dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Event Type</dt>
              <dd className="font-medium">{selectedLog.event}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Status</dt>
              <dd><Badge variant={selectedLog.status === 'success' ? 'success' : 'danger'}>{selectedLog.status}</Badge></dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Timestamp</dt>
              <dd>{formatDateTime(selectedLog.timestamp)}</dd>
            </div>
          </dl>
          <div className="mt-4">
            <p className="form-label">Payload</p>
            <pre className="mt-1 overflow-x-auto rounded-lg bg-slate-900 p-4 text-xs text-slate-100">
              {JSON.stringify(JSON.parse(selectedLog.payload), null, 2)}
            </pre>
          </div>
          {selectedLog.status === 'failed' && (
            <Button variant="outline" className="mt-4">
              <RefreshCw className="h-4 w-4" />
              Retry Webhook
            </Button>
          )}
        </Card>
      </div>
    </div>
  );
}
