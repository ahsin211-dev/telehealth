'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import { Button, Card, CardTitle, Input, Badge } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { formatDateTime } from '@/lib/utils';

const threads = [
  {
    id: '1',
    subject: 'Follow-up on your consultation',
    from: 'Dr. Sarah Chen',
    lastMessage: 'Your lab results look good. Let me know if you have any questions.',
    date: '2026-06-26T10:30:00Z',
    unread: true,
  },
  {
    id: '2',
    subject: 'Prescription refill reminder',
    from: 'Care Team',
    lastMessage: 'Your prescription is due for renewal in 7 days.',
    date: '2026-06-24T08:00:00Z',
    unread: true,
  },
  {
    id: '3',
    subject: 'Welcome to CareConnect',
    from: 'Support',
    lastMessage: 'Thank you for joining! Here are some tips to get started.',
    date: '2026-06-20T12:00:00Z',
    unread: false,
  },
];

export default function MessagesPage() {
  const { user } = useAuth();
  const [selected, setSelected] = useState(threads[0]);
  const [reply, setReply] = useState('');
  const [sent, setSent] = useState(false);

  function handleSend() {
    if (!reply.trim()) return;
    setSent(true);
    setReply('');
    setTimeout(() => setSent(false), 3000);
  }

  return (
    <div className="page-container">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Messages</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card padding="none" className="lg:col-span-1 overflow-hidden">
          <div className="border-b border-slate-200 p-4">
            <CardTitle>Inbox</CardTitle>
          </div>
          <div className="max-h-[500px] overflow-y-auto">
            {threads.map((thread) => (
              <button
                key={thread.id}
                onClick={() => setSelected(thread)}
                className={`w-full border-b border-slate-100 p-4 text-left hover:bg-slate-50 ${
                  selected.id === thread.id ? 'bg-primary-50' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className={`text-sm font-medium ${thread.unread ? 'text-slate-900' : 'text-slate-600'}`}>
                    {thread.from}
                  </p>
                  {thread.unread && <Badge variant="info">New</Badge>}
                </div>
                <p className="mt-1 text-sm font-medium text-slate-800">{thread.subject}</p>
                <p className="mt-1 truncate text-xs text-slate-500">{thread.lastMessage}</p>
                <p className="mt-1 text-xs text-slate-400">{formatDateTime(thread.date)}</p>
              </button>
            ))}
          </div>
        </Card>

        <Card padding="md" className="lg:col-span-2">
          <div className="border-b border-slate-200 pb-4">
            <h2 className="text-lg font-semibold text-slate-900">{selected.subject}</h2>
            <p className="text-sm text-slate-500">From: {selected.from}</p>
          </div>

          <div className="my-6 space-y-4">
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm text-slate-700">{selected.lastMessage}</p>
              <p className="mt-2 text-xs text-slate-400">{formatDateTime(selected.date)}</p>
            </div>
            {sent && (
              <div className="rounded-lg bg-primary-50 p-4">
                <p className="text-sm text-primary-800">Your reply has been sent.</p>
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 pt-4">
            <textarea
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm min-h-[100px]"
              placeholder={`Reply as ${user?.firstName}...`}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
            />
            <Button className="mt-3" onClick={handleSend} disabled={!reply.trim()}>
              <Send className="h-4 w-4" />
              Send Reply
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
