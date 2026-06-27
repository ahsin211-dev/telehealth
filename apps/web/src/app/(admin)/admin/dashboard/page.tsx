'use client';

import Link from 'next/link';
import { Users, UserCog, Package, DollarSign, TrendingUp, AlertTriangle } from 'lucide-react';
import { Card, CardTitle, Badge } from '@/components/ui';
import { formatCurrency } from '@/lib/utils';

const kpis = [
  { label: 'Active Patients', value: '2,847', change: '+12%', icon: Users, color: 'text-primary-600 bg-primary-50' },
  { label: 'Active Providers', value: '48', change: '+3', icon: UserCog, color: 'text-accent-600 bg-accent-50' },
  { label: 'Orders (30d)', value: '1,234', change: '+8%', icon: Package, color: 'text-amber-600 bg-amber-50' },
  { label: 'MRR', value: formatCurrency(284700), change: '+15%', icon: DollarSign, color: 'text-emerald-600 bg-emerald-50' },
];

const alerts = [
  { type: 'warning', message: '3 prescriptions pending provider approval > 24h' },
  { type: 'error', message: 'Truepill webhook failures detected (2 in last hour)' },
  { type: 'info', message: '12 new patient registrations today' },
];

const recentActivity = [
  { action: 'Patient registered', user: 'sarah.m@email.com', time: '2 min ago' },
  { action: 'Consultation completed', user: 'Dr. Chen', time: '15 min ago' },
  { action: 'Order shipped', user: 'ORD-1042', time: '32 min ago' },
  { action: 'Subscription upgraded', user: 'james.t@email.com', time: '1 hr ago' },
];

export default function AdminDashboardPage() {
  return (
    <div className="page-container">
      <h1 className="mb-8 text-2xl font-bold text-slate-900">Admin Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {kpis.map((kpi) => (
          <Card key={kpi.label} padding="md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{kpi.label}</p>
                <p className="text-2xl font-bold text-slate-900">{kpi.value}</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-emerald-600">
                  <TrendingUp className="h-3 w-3" />
                  {kpi.change}
                </p>
              </div>
              <div className={`rounded-lg p-3 ${kpi.color}`}>
                <kpi.icon className="h-6 w-6" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card padding="md">
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            System Alerts
          </CardTitle>
          <div className="mt-4 space-y-3">
            {alerts.map((alert, i) => (
              <div key={i} className="flex items-start gap-3 rounded-lg border border-slate-200 p-3">
                <Badge variant={alert.type === 'error' ? 'danger' : alert.type === 'warning' ? 'warning' : 'info'}>
                  {alert.type}
                </Badge>
                <p className="text-sm text-slate-700">{alert.message}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card padding="md">
          <CardTitle>Recent Activity</CardTitle>
          <div className="mt-4 space-y-3">
            {recentActivity.map((item, i) => (
              <div key={i} className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0">
                <div>
                  <p className="text-sm font-medium text-slate-900">{item.action}</p>
                  <p className="text-xs text-slate-500">{item.user}</p>
                </div>
                <span className="text-xs text-slate-400">{item.time}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { href: '/admin/patients', label: 'Manage Patients' },
          { href: '/admin/reports', label: 'View Reports' },
          { href: '/admin/compliance', label: 'Audit Logs' },
        ].map((link) => (
          <Link key={link.href} href={link.href}>
            <Card padding="md" className="hover:border-primary-300 transition-colors cursor-pointer text-center">
              <p className="font-medium text-primary-600">{link.label}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
