'use client';

import { useState } from 'react';
import { Send, Search } from 'lucide-react';
import { Button, Card, CardTitle, Input, Badge } from '@/components/ui';
import { formatDateTime } from '@/lib/utils';

const conversations = [
  { id: '1', patient: 'John D.', subject: 'Side effects question', lastMessage: 'Is hair shedding normal in the first month?', date: '2026-06-27T11:00:00Z', unread: true },
  { id: '2', patient: 'Maria S.', subject: 'Dosage adjustment', lastMessage: 'Can we increase the dose next visit?', date: '2026-06-26T15:30:00Z', unread: true },
  { id: '3', patient: 'Alex R.', subject: 'Lab results', lastMessage: 'Thank you for reviewing my labs.', date: '2026-06-25T09:00:00Z', unread: false },
];

export default function ProviderMessagesPage() {
  const [selected, setSelected] = useState(conversations[0]);
  const [reply, setReply] = useState('');
  const [search, setSearch] = useState('');

  const filtered = conversations.filter((c) =>
    c.patient.toLowerCase().includes(search.toLowerCase()) ||
    c.subject.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="page-container">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Messages</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card padding="none" className="lg:col-span-1">
          <div className="border-b border-slate-200 p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input className="pl-10" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
          <div className="max-h-[500px] overflow-y-auto">
            {filtered.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setSelected(conv)}
                className={`w-full border-b border-slate-100 p-4 text-left hover:bg-slate-50 ${selected.id === conv.id ? 'bg-accent-50' : ''}`}
              >
                <div className="flex justify-between">
                  <p className="font-medium text-slate-900">{conv.patient}</p>
                  {conv.unread && <Badge variant="info">New</Badge>}
                </div>
                <p className="text-sm text-slate-600">{conv.subject}</p>
                <p className="mt-1 truncate text-xs text-slate-400">{conv.lastMessage}</p>
              </button>
            ))}
          </div>
        </Card>

        <Card padding="md" className="lg:col-span-2">
          <CardTitle>{selected.subject}</CardTitle>
          <p className="text-sm text-slate-500">Patient: {selected.patient}</p>

          <div className="my-6 rounded-lg bg-slate-50 p-4">
            <p className="text-sm text-slate-700">{selected.lastMessage}</p>
            <p className="mt-2 text-xs text-slate-400">{formatDateTime(selected.date)}</p>
          </div>

          <textarea
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm min-h-[100px]"
            placeholder="Type your response..."
            value={reply}
            onChange={(e) => setReply(e.target.value)}
          />
          <Button className="mt-3" disabled={!reply.trim()}>
            <Send className="h-4 w-4" />
            Send Response
          </Button>
        </Card>
      </div>
    </div>
  );
}
