'use client';

import { useState } from 'react';
import { Headphones, Clock, CheckCircle } from 'lucide-react';
import { Card, CardTitle, Badge, Button } from '@/components/ui';
import { formatDateTime } from '@/lib/utils';

const tickets = [
  { id: 'TK-301', subject: 'Prescription not received', patient: 'Sarah M.', priority: 'high', status: 'open', created: '2026-06-27T09:00:00Z', assignee: 'Support Team' },
  { id: 'TK-302', subject: 'Billing question', patient: 'James T.', priority: 'normal', status: 'in_progress', created: '2026-06-26T14:30:00Z', assignee: 'Alex K.' },
  { id: 'TK-303', subject: 'Account access issue', patient: 'Maria S.', priority: 'urgent', status: 'open', created: '2026-06-27T10:15:00Z', assignee: 'Unassigned' },
  { id: 'TK-304', subject: 'Provider switch request', patient: 'Alex R.', priority: 'normal', status: 'resolved', created: '2026-06-25T11:00:00Z', assignee: 'Alex K.' },
];

export default function SupportPage() {
  const [selected, setSelected] = useState(tickets[0]);
  const [reply, setReply] = useState('');

  return (
    <div className="page-container">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Support Tickets</h1>
        <div className="flex gap-4 text-sm">
          <span className="flex items-center gap-1 text-amber-600"><Clock className="h-4 w-4" /> 2 Open</span>
          <span className="flex items-center gap-1 text-emerald-600"><CheckCircle className="h-4 w-4" /> 1 Resolved</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card padding="none" className="lg:col-span-1 overflow-hidden">
          <div className="border-b border-slate-200 p-4">
            <CardTitle className="flex items-center gap-2">
              <Headphones className="h-5 w-5" />
              Queue
            </CardTitle>
          </div>
          <div className="max-h-[500px] overflow-y-auto">
            {tickets.map((ticket) => (
              <button
                key={ticket.id}
                onClick={() => setSelected(ticket)}
                className={`w-full border-b border-slate-100 p-4 text-left hover:bg-slate-50 ${selected.id === ticket.id ? 'bg-primary-50' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-500">{ticket.id}</span>
                  <Badge variant={ticket.priority === 'urgent' ? 'danger' : ticket.priority === 'high' ? 'warning' : 'neutral'}>
                    {ticket.priority}
                  </Badge>
                </div>
                <p className="mt-1 font-medium text-slate-900">{ticket.subject}</p>
                <p className="text-sm text-slate-500">{ticket.patient}</p>
              </button>
            ))}
          </div>
        </Card>

        <Card padding="md" className="lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-lg font-semibold">{selected.subject}</h2>
              <p className="text-sm text-slate-500">{selected.id} · {selected.patient} · {formatDateTime(selected.created)}</p>
            </div>
            <Badge variant={selected.status === 'resolved' ? 'success' : selected.status === 'in_progress' ? 'warning' : 'info'}>
              {selected.status.replace('_', ' ')}
            </Badge>
          </div>

          <div className="my-6 rounded-lg bg-slate-50 p-4">
            <p className="text-sm text-slate-700">
              Patient reports they have not received their prescription order placed 5 days ago.
              Tracking shows delivered but patient confirms non-receipt.
            </p>
          </div>

          <textarea
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm min-h-[100px]"
            placeholder="Type your response..."
            value={reply}
            onChange={(e) => setReply(e.target.value)}
          />
          <div className="mt-3 flex gap-3">
            <Button disabled={!reply.trim()}>Send Reply</Button>
            <Button variant="outline">Escalate</Button>
            <Button variant="ghost" className="text-emerald-600">Mark Resolved</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
