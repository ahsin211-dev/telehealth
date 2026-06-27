'use client';

import { api } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableEmpty } from '@/components/ui/Table';
import { formatDate, asArray } from '@/lib/utils';

export default function AdminSubscriptionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Subscriptions</h1>
        <p className="mt-1 text-surface-500">Monitor patient subscription plans and billing.</p>
      </div>

      <PageState load={() => api.getAdminSubscriptions()}>
        {(subscriptions) => (
          <Card>
            <CardHeader><CardTitle>Active subscriptions</CardTitle></CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Started</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {asArray<Record<string, string>>(subscriptions).length === 0 ? (
                    <TableEmpty message="No subscriptions found" />
                  ) : (
                    asArray<Record<string, string>>(subscriptions).map((sub) => (
                      <TableRow key={sub.id}>
                        <TableCell className="font-medium">{sub.patientName}</TableCell>
                        <TableCell>{sub.planName}</TableCell>
                        <TableCell><Badge variant="success">{sub.status}</Badge></TableCell>
                        <TableCell>{sub.amount}</TableCell>
                        <TableCell>{sub.startedAt ? formatDate(sub.startedAt) : '—'}</TableCell>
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
