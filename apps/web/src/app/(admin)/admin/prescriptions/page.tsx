'use client';

import { api } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableEmpty } from '@/components/ui/Table';
import { formatDate, asArray } from '@/lib/utils';

export default function AdminPrescriptionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Prescriptions</h1>
        <p className="mt-1 text-surface-500">Review and manage prescription orders.</p>
      </div>

      <PageState load={() => api.getAdminPrescriptions()}>
        {(prescriptions) => (
          <Card>
            <CardHeader><CardTitle>All prescriptions</CardTitle></CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Medication</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {asArray<Record<string, string>>(prescriptions).length === 0 ? (
                    <TableEmpty message="No prescriptions found" />
                  ) : (
                    asArray<Record<string, string>>(prescriptions).map((rx) => (
                      <TableRow key={rx.id}>
                        <TableCell className="font-medium">{rx.patientName}</TableCell>
                        <TableCell>{rx.medication}</TableCell>
                        <TableCell>{rx.providerName}</TableCell>
                        <TableCell><Badge variant="info">{rx.status}</Badge></TableCell>
                        <TableCell>{rx.createdAt ? formatDate(rx.createdAt) : '—'}</TableCell>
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
