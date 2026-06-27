'use client';

import { api } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableEmpty } from '@/components/ui/Table';
import { asArray } from '@/lib/utils';

export default function AdminProvidersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Providers</h1>
        <p className="mt-1 text-surface-500">Manage licensed healthcare providers.</p>
      </div>

      <PageState load={() => api.getAdminProviders()}>
        {(providers) => (
          <Card>
            <CardHeader><CardTitle>Provider roster</CardTitle></CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Specialty</TableHead>
                    <TableHead>Network</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Patients</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {asArray<Record<string, string | number>>(providers).length === 0 ? (
                    <TableEmpty message="No providers found" />
                  ) : (
                    asArray<Record<string, string | number>>(providers).map((provider) => (
                      <TableRow key={provider.id as string}>
                        <TableCell className="font-medium">{provider.name as string}</TableCell>
                        <TableCell>{provider.specialty as string}</TableCell>
                        <TableCell>{provider.network as string}</TableCell>
                        <TableCell><Badge variant="success">{provider.status as string}</Badge></TableCell>
                        <TableCell>{provider.patientCount as number}</TableCell>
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
