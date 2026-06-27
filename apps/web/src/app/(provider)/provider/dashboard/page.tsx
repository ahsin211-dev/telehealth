'use client';

import Link from 'next/link';
import { Users, Clock, MessageSquare } from 'lucide-react';
import { api } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function ProviderDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Provider dashboard</h1>
        <p className="mt-1 text-surface-500">Overview of your clinical workload today.</p>
      </div>

      <PageState load={() => api.getProviderDashboard()}>
        {(data) => (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: 'Patients in queue', value: (data.queueCount as number) ?? 0, icon: Users },
                { label: 'Today\'s appointments', value: (data.todayAppointments as number) ?? 0, icon: Clock },
                { label: 'Unread messages', value: (data.unreadMessages as number) ?? 0, icon: MessageSquare },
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

            <Card>
              <CardHeader>
                <CardTitle>Quick actions</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-3">
                <Link href="/provider/queue"><Button>View patient queue</Button></Link>
                <Link href="/provider/schedule"><Button variant="outline">Manage schedule</Button></Link>
                <Link href="/provider/messages"><Button variant="outline">Messages</Button></Link>
              </CardContent>
            </Card>
          </>
        )}
      </PageState>
    </div>
  );
}
