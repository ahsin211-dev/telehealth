'use client';

import Link from 'next/link';
import {
  Calendar,
  MessageSquare,
  Package,
  ArrowRight,
  Video,
  ClipboardCheck,
} from 'lucide-react';
import { Card, CardTitle, Badge, Button } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { formatDate, formatDateTime } from '@/lib/utils';

const upcomingAppointments = [
  {
    id: '1',
    provider: 'Dr. Sarah Chen',
    date: '2026-06-28T14:00:00Z',
    type: 'Video Consultation',
    status: 'confirmed',
  },
];

const recentOrders = [
  { id: 'ORD-1042', medication: 'Finasteride 1mg', status: 'shipped', date: '2026-06-25' },
  { id: 'ORD-1038', medication: 'Minoxidil 5%', status: 'delivered', date: '2026-06-18' },
];

const actionItems = [
  { label: 'Complete medical intake', done: true, href: '/patient/intake' },
  { label: 'Eligibility screening', done: true, href: '/patient/eligibility' },
  { label: 'Sign consent forms', done: true, href: '/patient/consent' },
  { label: 'Schedule first consultation', done: false, href: '/patient/appointments' },
];

export default function PatientDashboardPage() {
  const { user } = useAuth();

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome back, {user?.firstName || 'there'}
        </h1>
        <p className="mt-1 text-slate-500">Here&apos;s an overview of your care journey</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: 'Next Appointment', value: 'Tomorrow', icon: Calendar, color: 'text-primary-600 bg-primary-50' },
              { label: 'Unread Messages', value: '2', icon: MessageSquare, color: 'text-accent-600 bg-accent-50' },
              { label: 'Active Orders', value: '1', icon: Package, color: 'text-amber-600 bg-amber-50' },
            ].map((stat) => (
              <Card key={stat.label} padding="md">
                <div className={`mb-3 inline-flex rounded-lg p-2 ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
                <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                <p className="text-sm text-slate-500">{stat.label}</p>
              </Card>
            ))}
          </div>

          <Card padding="md">
            <div className="flex items-center justify-between">
              <CardTitle>Upcoming Appointments</CardTitle>
              <Link href="/patient/appointments">
                <Button variant="ghost" size="sm">
                  View all <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            {upcomingAppointments.length > 0 ? (
              <div className="mt-4 space-y-3">
                {upcomingAppointments.map((apt) => (
                  <div key={apt.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100">
                        <Video className="h-5 w-5 text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{apt.provider}</p>
                        <p className="text-sm text-slate-500">{formatDateTime(apt.date)} · {apt.type}</p>
                      </div>
                    </div>
                    <Badge variant="success">{apt.status}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">No upcoming appointments</p>
            )}
          </Card>

          <Card padding="md">
            <CardTitle>Recent Orders</CardTitle>
            <table className="data-table mt-4">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Medication</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="font-medium">{order.id}</td>
                    <td>{order.medication}</td>
                    <td><Badge variant={order.status === 'delivered' ? 'success' : 'info'}>{order.status}</Badge></td>
                    <td>{formatDate(order.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>

        <div className="space-y-6">
          <Card padding="md">
            <CardTitle>Onboarding Progress</CardTitle>
            <ul className="mt-4 space-y-3">
              {actionItems.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="flex items-center gap-3 rounded-lg p-2 hover:bg-slate-50"
                  >
                    <ClipboardCheck className={`h-5 w-5 ${item.done ? 'text-emerald-500' : 'text-slate-300'}`} />
                    <span className={item.done ? 'text-slate-500 line-through' : 'text-slate-900'}>
                      {item.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <Card padding="md" className="bg-primary-50 border-primary-200">
            <CardTitle>Need Help?</CardTitle>
            <p className="mt-2 text-sm text-slate-600">
              Our care team is available 24/7 to answer your questions.
            </p>
            <Link href="/patient/messages" className="mt-4 block">
              <Button variant="primary" size="sm" className="w-full">
                <MessageSquare className="h-4 w-4" />
                Send a Message
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
