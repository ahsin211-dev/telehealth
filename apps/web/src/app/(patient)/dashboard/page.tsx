'use client';

import Link from 'next/link';
import { Calendar, MessageSquare, Package, ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export default function PatientDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Dashboard</h1>
        <p className="mt-1 text-surface-500">Welcome back. Here&apos;s an overview of your care.</p>
      </div>

      <PageState load={() => api.getPatientDashboard()}>
        {(data) => (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Upcoming appointments', value: (data.upcomingAppointments as number) ?? 0, icon: Calendar },
                { label: 'Unread messages', value: (data.unreadMessages as number) ?? 0, icon: MessageSquare },
                { label: 'Active orders', value: (data.activeOrders as number) ?? 0, icon: Package },
                { label: 'Care status', value: (data.status as string) ?? 'Active', icon: null },
              ].map((stat) => (
                <Card key={stat.label}>
                  <CardContent className="pt-6">
                    <p className="text-sm text-surface-500">{stat.label}</p>
                    <p className="mt-1 text-2xl font-bold text-surface-900">
                      {typeof stat.value === 'number' ? stat.value : (
                        <Badge variant="success">{stat.value}</Badge>
                      )}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Next steps</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Link href="/onboarding" className="flex items-center justify-between rounded-lg border border-surface-200 p-4 hover:bg-surface-50">
                    <span className="text-sm font-medium">Complete onboarding</span>
                    <ArrowRight className="h-4 w-4 text-surface-400" />
                  </Link>
                  <Link href="/appointments" className="flex items-center justify-between rounded-lg border border-surface-200 p-4 hover:bg-surface-50">
                    <span className="text-sm font-medium">Schedule an appointment</span>
                    <ArrowRight className="h-4 w-4 text-surface-400" />
                  </Link>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-surface-500">
                    {(data.recentActivity as string) || 'No recent activity to display.'}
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
