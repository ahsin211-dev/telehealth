'use client';

import { api } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableEmpty } from '@/components/ui/Table';
import { asArray } from '@/lib/utils';

export default function AdminPharmaciesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Pharmacies</h1>
        <p className="mt-1 text-surface-500">Partner pharmacy networks and integrations.</p>
      </div>

      <PageState load={() => api.getAdminPharmacies()}>
        {(pharmacies) => (
          <Card>
            <CardHeader><CardTitle>Pharmacy partners</CardTitle></CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Network</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Orders (30d)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {asArray<Record<string, string | number>>(pharmacies).length === 0 ? (
                    <TableEmpty message="No pharmacies configured" />
                  ) : (
                    asArray<Record<string, string | number>>(pharmacies).map((pharmacy) => (
                      <TableRow key={pharmacy.id as string}>
                        <TableCell className="font-medium">{pharmacy.name as string}</TableCell>
                        <TableCell>{pharmacy.network as string}</TableCell>
                        <TableCell><Badge variant="success">{pharmacy.status as string}</Badge></TableCell>
                        <TableCell>{pharmacy.ordersCount as number}</TableCell>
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
