'use client';

import { api } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableEmpty } from '@/components/ui/Table';
import { formatDate, asArray } from '@/lib/utils';
import { useState } from 'react';

export default function AdminPatientsPage() {
  const [search, setSearch] = useState('');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Patients</h1>
        <p className="mt-1 text-surface-500">Manage patient accounts and statuses.</p>
      </div>

      <Input
        placeholder="Search patients..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-sm"
      />

      <PageState load={() => api.getAdminPatients(search ? { search } : undefined)}>
        {(response) => {
          const patients = asArray<Record<string, string>>(response.items ?? response);

          return (
            <Card>
              <CardHeader><CardTitle>All patients</CardTitle></CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Joined</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {!Array.isArray(patients) || patients.length === 0 ? (
                      <TableEmpty message="No patients found" />
                    ) : (
                      patients.map((patient) => (
                        <TableRow key={patient.id}>
                          <TableCell className="font-medium">{patient.name || `${patient.firstName} ${patient.lastName}`}</TableCell>
                          <TableCell>{patient.email}</TableCell>
                          <TableCell><Badge variant="info">{patient.status}</Badge></TableCell>
                          <TableCell>{patient.createdAt ? formatDate(patient.createdAt) : '—'}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          );
        }}
      </PageState>
    </div>
  );
}
