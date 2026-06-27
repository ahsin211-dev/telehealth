'use client';

import { api } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { formatDateTime, asArray } from '@/lib/utils';

interface Message {
  id: string;
  patientName: string;
  subject?: string;
  body: string;
  createdAt: string;
  unread: boolean;
}

export default function ProviderMessagesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Messages</h1>
        <p className="mt-1 text-surface-500">Patient communications and care coordination.</p>
      </div>

      <PageState load={() => api.getProviderMessages()}>
        {(messages) => (
          <div className="space-y-3">
            {asArray<Message>(messages).length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-sm text-surface-500">
                  No messages
                </CardContent>
              </Card>
            ) : (
              asArray<Message>(messages).map((msg) => (
                <Card key={msg.id} className={msg.unread ? 'border-brand-300' : ''}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{msg.patientName}</CardTitle>
                      <span className="text-xs text-surface-500">{formatDateTime(msg.createdAt)}</span>
                    </div>
                    {msg.subject && <p className="text-sm text-surface-600">{msg.subject}</p>}
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-surface-700">{msg.body}</p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}
      </PageState>
    </div>
  );
}
