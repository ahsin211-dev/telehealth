'use client';

import { api } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableEmpty } from '@/components/ui/Table';
import { formatDate, asArray } from '@/lib/utils';
import { Package } from 'lucide-react';

interface Order {
  id: string;
  medication: string;
  status: string;
  pharmacy: string;
  createdAt: string;
  trackingNumber?: string;
}

const statusVariant: Record<string, 'default' | 'info' | 'success' | 'warning' | 'danger'> = {
  pending: 'warning',
  processing: 'info',
  shipped: 'info',
  delivered: 'success',
  cancelled: 'danger',
  failed: 'danger',
};

export default function OrdersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Orders</h1>
        <p className="mt-1 text-surface-500">Track your prescription orders and deliveries.</p>
      </div>

      <PageState load={() => api.getOrders()}>
        {(orders) => (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Your orders
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Medication</TableHead>
                    <TableHead>Pharmacy</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Ordered</TableHead>
                    <TableHead>Tracking</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {asArray<Order>(orders).length === 0 ? (
                    <TableEmpty message="No orders found" />
                  ) : (
                    asArray<Order>(orders).map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.medication}</TableCell>
                        <TableCell>{order.pharmacy}</TableCell>
                        <TableCell>
                          <Badge variant={statusVariant[order.status] || 'default'}>
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(order.createdAt)}</TableCell>
                        <TableCell>{order.trackingNumber || '—'}</TableCell>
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
