'use client';

import { api } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableEmpty } from '@/components/ui/Table';
import { formatDateTime, asArray } from '@/lib/utils';

interface ScheduleSlot {
  id: string;
  scheduledAt: string;
  patientName: string;
  type: string;
  status: string;
}

export default function ProviderSchedulePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Schedule</h1>
        <p className="mt-1 text-surface-500">Your upcoming appointments and availability.</p>
      </div>

      <PageState load={() => api.getProviderSchedule()}>
        {(schedule) => (
          <Card>
            <CardHeader><CardTitle>Upcoming appointments</CardTitle></CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & time</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {asArray<ScheduleSlot>(schedule).length === 0 ? (
                    <TableEmpty message="No scheduled appointments" />
                  ) : (
                    asArray<ScheduleSlot>(schedule).map((slot) => (
                      <TableRow key={slot.id}>
                        <TableCell>{formatDateTime(slot.scheduledAt)}</TableCell>
                        <TableCell className="font-medium">{slot.patientName}</TableCell>
                        <TableCell className="capitalize">{slot.type}</TableCell>
                        <TableCell><Badge variant="info">{slot.status}</Badge></TableCell>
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
