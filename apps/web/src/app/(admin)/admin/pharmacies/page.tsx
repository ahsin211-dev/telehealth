'use client';

import { Card, Badge, Button } from '@/components/ui';

const pharmacies = [
  { id: 'PH-01', name: 'Truepill', network: 'truepill', status: 'active', orders: 456, avgFulfillment: '2.1 days', states: 50 },
  { id: 'PH-02', name: 'Capsule', network: 'capsule', status: 'active', orders: 312, avgFulfillment: '1.8 days', states: 12 },
  { id: 'PH-03', name: 'Alto Pharmacy', network: 'alto', status: 'active', orders: 189, avgFulfillment: '1.5 days', states: 8 },
  { id: 'PH-04', name: 'Empower Pharmacy', network: 'empower', status: 'active', orders: 98, avgFulfillment: '3.2 days', states: 50 },
  { id: 'PH-05', name: 'Hallandale Pharmacy', network: 'hallandale', status: 'inactive', orders: 0, avgFulfillment: '—', states: 50 },
];

export default function AdminPharmaciesPage() {
  return (
    <div className="page-container">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Pharmacies</h1>
        <Button size="sm">Add Integration</Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {pharmacies.map((ph) => (
          <Card key={ph.id} padding="md">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-slate-900">{ph.name}</h3>
                <p className="text-sm text-slate-500">{ph.id}</p>
              </div>
              <Badge variant={ph.status === 'active' ? 'success' : 'neutral'}>{ph.status}</Badge>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Network</dt>
                <dd><Badge variant="neutral">{ph.network}</Badge></dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Orders (30d)</dt>
                <dd className="font-medium">{ph.orders}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Avg Fulfillment</dt>
                <dd>{ph.avgFulfillment}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">States Served</dt>
                <dd>{ph.states}</dd>
              </div>
            </dl>
            <Button variant="outline" size="sm" className="mt-4 w-full">Configure</Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
