'use client';

import { api } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CreditCard, Calendar } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default function SubscriptionPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Subscription</h1>
        <p className="mt-1 text-surface-500">Manage your care plan and billing.</p>
      </div>

      <PageState load={() => api.getSubscription()}>
        {(sub) => (
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Current plan
                </CardTitle>
                <CardDescription>Your active subscription details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-surface-500">Plan</span>
                  <span className="font-semibold">{(sub.planName as string) || 'Complete Care'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-surface-500">Status</span>
                  <Badge variant={(sub.status as string) === 'active' ? 'success' : 'warning'}>
                    {(sub.status as string) || 'active'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-surface-500">Price</span>
                  <span className="font-semibold">{(sub.price as string) || '$79/month'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-surface-500 flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Next billing
                  </span>
                  <span>{sub.nextBillingDate ? formatDate(sub.nextBillingDate as string) : '—'}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Manage subscription</CardTitle>
                <CardDescription>Update payment method or change your plan</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full">Update payment method</Button>
                <Button variant="outline" className="w-full">Change plan</Button>
                <Button variant="ghost" className="w-full text-red-600 hover:text-red-700 hover:bg-red-50">
                  Cancel subscription
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </PageState>
    </div>
  );
}
