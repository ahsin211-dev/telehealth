'use client';

import { Package, Truck, MapPin } from 'lucide-react';
import { Card, CardTitle, Badge } from '@/components/ui';
import { formatDate } from '@/lib/utils';
import { statusToBadgeVariant } from '@/components/ui/Badge';

const orders = [
  {
    id: 'ORD-1042',
    medication: 'Finasteride 1mg (90 tablets)',
    pharmacy: 'Truepill Pharmacy',
    status: 'shipped',
    orderedAt: '2026-06-22',
    shippedAt: '2026-06-25',
    tracking: '1Z999AA10123456784',
    estimatedDelivery: '2026-06-29',
  },
  {
    id: 'ORD-1038',
    medication: 'Minoxidil 5% Solution (3-month supply)',
    pharmacy: 'Capsule Pharmacy',
    status: 'delivered',
    orderedAt: '2026-06-15',
    shippedAt: '2026-06-17',
    tracking: '1Z999AA10987654321',
    estimatedDelivery: '2026-06-20',
  },
  {
    id: 'ORD-1025',
    medication: 'Ketoconazole Shampoo 2%',
    pharmacy: 'Truepill Pharmacy',
    status: 'processing',
    orderedAt: '2026-06-27',
    shippedAt: null,
    tracking: null,
    estimatedDelivery: '2026-07-02',
  },
];

const statusSteps = ['received', 'processing', 'shipped', 'delivered'];

export default function OrdersPage() {
  return (
    <div className="page-container">
      <h1 className="mb-2 text-2xl font-bold text-slate-900">Orders</h1>
      <p className="mb-8 text-slate-500">Track your prescription deliveries</p>

      <div className="space-y-6">
        {orders.map((order) => {
          const currentStep = statusSteps.indexOf(order.status);
          return (
            <Card key={order.id} padding="lg">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <Package className="h-5 w-5 text-primary-600" />
                    <CardTitle>{order.id}</CardTitle>
                    <Badge variant={statusToBadgeVariant(order.status)}>{order.status}</Badge>
                  </div>
                  <p className="mt-2 font-medium text-slate-900">{order.medication}</p>
                  <p className="text-sm text-slate-500">{order.pharmacy}</p>
                </div>
                <div className="text-sm text-slate-500">
                  <p>Ordered: {formatDate(order.orderedAt)}</p>
                  {order.tracking && (
                    <p className="mt-1 flex items-center gap-1">
                      <Truck className="h-4 w-4" />
                      {order.tracking}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between">
                {statusSteps.map((step, i) => (
                  <div key={step} className="flex flex-1 flex-col items-center">
                    <div
                      className={`h-3 w-3 rounded-full ${
                        i <= currentStep ? 'bg-primary-600' : 'bg-slate-200'
                      }`}
                    />
                    <p className={`mt-2 text-xs capitalize ${i <= currentStep ? 'text-primary-700 font-medium' : 'text-slate-400'}`}>
                      {step}
                    </p>
                  </div>
                ))}
              </div>

              {order.status === 'shipped' && (
                <div className="mt-4 flex items-center gap-2 rounded-lg bg-accent-50 p-3 text-sm text-accent-800">
                  <MapPin className="h-4 w-4" />
                  Estimated delivery: {formatDate(order.estimatedDelivery)}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
