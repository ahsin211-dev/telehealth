'use client';

import { Users, Stethoscope, CreditCard, Headphones } from 'lucide-react';
import { api } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Admin dashboard</h1>
        <p className="mt-1 text-surface-500">Platform overview and key metrics.</p>
      </div>

      <PageState load={() => api.getAdminDashboard()}>
        {(data) => (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Total patients', value: (data.totalPatients as number) ?? 0, icon: Users },
                { label: 'Active providers', value: (data.activeProviders as number) ?? 0, icon: Stethoscope },
                { label: 'Active subscriptions', value: (data.activeSubscriptions as number) ?? 0, icon: CreditCard },
                { label: 'Open support tickets', value: (data.openTickets as number) ?? 0, icon: Headphones },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <Card key={stat.label}>
                    <CardContent className="flex items-center gap-4 pt-6">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100">
                        <Icon className="h-6 w-6 text-brand-600" />
                      </div>
                      <div>
                        <p className="text-sm text-surface-500">{stat.label}</p>
                        <p className="text-2xl font-bold text-surface-900">{stat.value}</p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader><CardTitle>Revenue (MTD)</CardTitle></CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-surface-900">
                    {(data.revenueMtd as string) || '$0'}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Consultations (MTD)</CardTitle></CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-surface-900">
                    {(data.consultationsMtd as number) ?? 0}
                  </p>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </PageState>
    </div>
  );
}
