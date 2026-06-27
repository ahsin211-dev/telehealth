'use client';

import { useState } from 'react';
import { CreditCard, Check } from 'lucide-react';
import { Button, Card, CardTitle, CardDescription, Badge, Alert } from '@/components/ui';
import { formatCurrency, formatDate } from '@/lib/utils';

const currentPlan = {
  name: 'Complete Care',
  price: 99,
  status: 'active',
  nextBilling: '2026-07-15',
  paymentMethod: 'Visa ending in 4242',
};

const billingHistory = [
  { id: '1', date: '2026-06-15', amount: 99, status: 'succeeded' },
  { id: '2', date: '2026-05-15', amount: 99, status: 'succeeded' },
  { id: '3', date: '2026-04-15', amount: 99, status: 'succeeded' },
];

export default function SubscriptionPage() {
  const [showCancel, setShowCancel] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  return (
    <div className="page-container max-w-3xl">
      <h1 className="mb-8 text-2xl font-bold text-slate-900">Subscription</h1>

      {cancelled && (
        <Alert variant="info" className="mb-6">
          Your subscription will remain active until {formatDate(currentPlan.nextBilling)}.
        </Alert>
      )}

      <Card padding="lg" className="mb-6">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>{currentPlan.name}</CardTitle>
            <CardDescription>Your current subscription plan</CardDescription>
          </div>
          <Badge variant="success">{currentPlan.status}</Badge>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-sm text-slate-500">Monthly Price</p>
            <p className="text-2xl font-bold text-slate-900">{formatCurrency(currentPlan.price)}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Next Billing Date</p>
            <p className="text-lg font-semibold text-slate-900">{formatDate(currentPlan.nextBilling)}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Payment Method</p>
            <p className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              <CreditCard className="h-5 w-5 text-slate-400" />
              {currentPlan.paymentMethod}
            </p>
          </div>
        </div>

        <ul className="mt-6 space-y-2">
          {['Unlimited async consultations', '2 video visits/month', 'Free expedited shipping'].map((f) => (
            <li key={f} className="flex items-center gap-2 text-sm text-slate-600">
              <Check className="h-4 w-4 text-primary-600" />
              {f}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex gap-3">
          <Button variant="outline">Change Plan</Button>
          <Button variant="outline">Update Payment</Button>
          {!cancelled && (
            <Button variant="ghost" className="text-red-600" onClick={() => setShowCancel(true)}>
              Cancel Subscription
            </Button>
          )}
        </div>
      </Card>

      {showCancel && !cancelled && (
        <Card padding="lg" className="mb-6 border-red-200">
          <CardTitle>Cancel Subscription?</CardTitle>
          <CardDescription>
            You&apos;ll lose access to provider consultations and free shipping after your current billing period.
          </CardDescription>
          <div className="mt-4 flex gap-3">
            <Button variant="danger" onClick={() => { setCancelled(true); setShowCancel(false); }}>
              Confirm Cancellation
            </Button>
            <Button variant="outline" onClick={() => setShowCancel(false)}>Keep Subscription</Button>
          </div>
        </Card>
      )}

      <Card padding="md">
        <CardTitle>Billing History</CardTitle>
        <table className="data-table mt-4">
          <thead>
            <tr>
              <th>Date</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {billingHistory.map((bill) => (
              <tr key={bill.id}>
                <td>{formatDate(bill.date)}</td>
                <td>{formatCurrency(bill.amount)}</td>
                <td><Badge variant="success">{bill.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
