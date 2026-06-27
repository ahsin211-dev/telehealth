'use client';

import { useState } from 'react';
import { createMessageSchema } from '@telehealth/shared';
import { api, ApiError } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { formatDateTime, asArray } from '@/lib/utils';
import { Send } from 'lucide-react';

interface Message {
  id: string;
  subject?: string;
  body: string;
  senderName: string;
  createdAt: string;
  isFromPatient: boolean;
}

export default function PatientMessagesPage() {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [recipientId, setRecipientId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSend = async () => {
    setError(null);
    const result = createMessageSchema.safeParse({ recipientId, subject, body });
    if (!result.success) {
      setError('Please fill in all required fields.');
      return;
    }

    setIsSending(true);
    try {
      await api.sendMessage(result.data);
      setSubject('');
      setBody('');
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to send message.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Messages</h1>
        <p className="mt-1 text-surface-500">Communicate securely with your care team.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader><CardTitle>New message</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {error && <Alert variant="error">{error}</Alert>}
            <Input label="Recipient ID" value={recipientId} onChange={(e) => setRecipientId(e.target.value)} hint="Your provider's ID" />
            <Input label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-surface-700">Message</label>
              <textarea
                className="block w-full rounded-lg border border-surface-300 px-3 py-2 text-sm"
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </div>
            <Button onClick={handleSend} isLoading={isSending} className="w-full">
              <Send className="h-4 w-4" />
              Send message
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Conversation history</CardTitle></CardHeader>
          <CardContent>
            <PageState key={refreshKey} load={() => api.getMessages()}>
              {(messages) => (
                <div className="space-y-4">
                  {asArray<Message>(messages).length === 0 ? (
                    <p className="text-center text-sm text-surface-500 py-8">No messages yet</p>
                  ) : (
                    asArray<Message>(messages).map((msg) => (
                      <div
                        key={msg.id}
                        className={`rounded-lg p-4 ${msg.isFromPatient ? 'bg-brand-50 ml-8' : 'bg-surface-50 mr-8'}`}
                      >
                        <div className="flex items-center justify-between text-xs text-surface-500">
                          <span className="font-medium">{msg.senderName}</span>
                          <span>{formatDateTime(msg.createdAt)}</span>
                        </div>
                        {msg.subject && <p className="mt-1 text-sm font-medium">{msg.subject}</p>}
                        <p className="mt-2 text-sm text-surface-700">{msg.body}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </PageState>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
