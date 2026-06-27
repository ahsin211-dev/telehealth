'use client';

import { api } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableEmpty } from '@/components/ui/Table';
import { formatDateTime, asArray } from '@/lib/utils';

export default function AdminWebhooksPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Webhooks</h1>
          <p className="mt-1 text-surface-500">Manage outbound webhook endpoints and delivery logs.</p>
        </div>
        <Button>Add webhook</Button>
      </div>

      <PageState load={() => api.getAdminWebhooks()}>
        {(webhooks) => (
          <Card>
            <CardHeader><CardTitle>Configured webhooks</CardTitle></CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>URL</TableHead>
                    <TableHead>Events</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last delivery</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {asArray<Record<string, string>>(webhooks).length === 0 ? (
                    <TableEmpty message="No webhooks configured" />
                  ) : (
                    asArray<Record<string, string>>(webhooks).map((webhook) => (
                      <TableRow key={webhook.id}>
                        <TableCell className="font-mono text-xs">{webhook.url}</TableCell>
                        <TableCell>{webhook.events}</TableCell>
                        <TableCell><Badge variant="success">{webhook.status}</Badge></TableCell>
                        <TableCell>{webhook.lastDelivery ? formatDateTime(webhook.lastDelivery) : '—'}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </PageState>
    </div>
  );
}
