'use client';

import { api } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableEmpty } from '@/components/ui/Table';
import { formatDateTime, asArray } from '@/lib/utils';

export default function AdminSupportPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Support</h1>
        <p className="mt-1 text-surface-500">Customer support tickets and inquiries.</p>
      </div>

      <PageState load={() => api.getAdminSupport()}>
        {(tickets) => (
          <Card>
            <CardHeader><CardTitle>Support tickets</CardTitle></CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subject</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {asArray<Record<string, string>>(tickets).length === 0 ? (
                    <TableEmpty message="No support tickets" />
                  ) : (
                    asArray<Record<string, string>>(tickets).map((ticket) => (
                      <TableRow key={ticket.id}>
                        <TableCell className="font-medium">{ticket.subject}</TableCell>
                        <TableCell>{ticket.patientName}</TableCell>
                        <TableCell>
                          <Badge variant={ticket.priority === 'high' ? 'danger' : 'default'}>
                            {ticket.priority}
                          </Badge>
                        </TableCell>
                        <TableCell><Badge variant="warning">{ticket.status}</Badge></TableCell>
                        <TableCell>{ticket.createdAt ? formatDateTime(ticket.createdAt) : '—'}</TableCell>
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
