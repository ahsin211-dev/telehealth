'use client';

import Link from 'next/link';
import { api } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableEmpty } from '@/components/ui/Table';
import { formatDateTime, asArray } from '@/lib/utils';
import { ArrowRight } from 'lucide-react';

interface QueueItem {
  id: string;
  patientId: string;
  patientName: string;
  reason: string;
  priority: string;
  waitingSince: string;
  status: string;
}

export default function ProviderQueuePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Patient queue</h1>
        <p className="mt-1 text-surface-500">Review and accept patients awaiting consultation.</p>
      </div>

      <PageState load={() => api.getProviderQueue()}>
        {(queue) => (
          <Card>
            <CardHeader><CardTitle>Waiting patients</CardTitle></CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Waiting since</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {asArray<QueueItem>(queue).length === 0 ? (
                    <TableEmpty message="Queue is empty" />
                  ) : (
                    asArray<QueueItem>(queue).map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.patientName}</TableCell>
                        <TableCell>{item.reason}</TableCell>
                        <TableCell>
                          <Badge variant={item.priority === 'high' ? 'danger' : 'default'}>
                            {item.priority}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDateTime(item.waitingSince)}</TableCell>
                        <TableCell><Badge variant="warning">{item.status}</Badge></TableCell>
                        <TableCell>
                          <Link href={`/provider/patients/${item.patientId}`}>
                            <Button size="sm" variant="ghost">
                              View <ArrowRight className="h-3 w-3" />
                            </Button>
                          </Link>
                        </TableCell>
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
