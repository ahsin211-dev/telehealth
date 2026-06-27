'use client';

import { useState } from 'react';
import { BarChart3, Download, TrendingUp, Users, DollarSign } from 'lucide-react';
import { Card, CardTitle, Button, Badge } from '@/components/ui';
import { formatCurrency } from '@/lib/utils';

const reportTypes = [
  { id: 'revenue', name: 'Revenue Report', description: 'MRR, churn, and payment analytics' },
  { id: 'patients', name: 'Patient Growth', description: 'Registrations, activations, and retention' },
  { id: 'consultations', name: 'Consultation Metrics', description: 'Volume, wait times, and completion rates' },
  { id: 'pharmacy', name: 'Pharmacy Fulfillment', description: 'Order volumes and fulfillment times by partner' },
  { id: 'compliance', name: 'Compliance Summary', description: 'PHI access, consent rates, and audit overview' },
];

const monthlyData = [
  { month: 'Jan', patients: 2100, revenue: 198000, consultations: 890 },
  { month: 'Feb', patients: 2250, revenue: 215000, consultations: 945 },
  { month: 'Mar', patients: 2380, revenue: 232000, consultations: 1020 },
  { month: 'Apr', patients: 2510, revenue: 248000, consultations: 1085 },
  { month: 'May', patients: 2680, revenue: 265000, consultations: 1150 },
  { month: 'Jun', patients: 2847, revenue: 284700, consultations: 1234 },
];

export default function ReportsPage() {
  const [selectedReport, setSelectedReport] = useState('revenue');
  const [dateRange, setDateRange] = useState('30d');

  const maxRevenue = Math.max(...monthlyData.map((d) => d.revenue));

  return (
    <div className="page-container">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
        <div className="flex gap-2">
          <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm" value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 mb-8">
        {[
          { label: 'Total Revenue', value: formatCurrency(284700), icon: DollarSign, change: '+15%' },
          { label: 'Active Patients', value: '2,847', icon: Users, change: '+12%' },
          { label: 'Consultations', value: '1,234', icon: BarChart3, change: '+8%' },
        ].map((stat) => (
          <Card key={stat.label} padding="md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{stat.label}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-emerald-600">
                  <TrendingUp className="h-3 w-3" />
                  {stat.change}
                </p>
              </div>
              <stat.icon className="h-8 w-8 text-primary-600" />
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <Card padding="md" className="lg:col-span-1">
          <CardTitle>Report Types</CardTitle>
          <div className="mt-4 space-y-2">
            {reportTypes.map((report) => (
              <button
                key={report.id}
                onClick={() => setSelectedReport(report.id)}
                className={`w-full rounded-lg p-3 text-left text-sm transition-colors ${
                  selectedReport === report.id ? 'bg-primary-50 text-primary-700' : 'hover:bg-slate-50'
                }`}
              >
                <p className="font-medium">{report.name}</p>
                <p className="mt-0.5 text-xs text-slate-500">{report.description}</p>
              </button>
            ))}
          </div>
        </Card>

        <Card padding="md" className="lg:col-span-3">
          <CardTitle>Revenue Trend</CardTitle>
          <div className="mt-6 flex items-end gap-4 h-48">
            {monthlyData.map((d) => (
              <div key={d.month} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className="w-full rounded-t-lg bg-primary-500 transition-all hover:bg-primary-600"
                  style={{ height: `${(d.revenue / maxRevenue) * 100}%`, minHeight: '8px' }}
                />
                <span className="text-xs text-slate-500">{d.month}</span>
              </div>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-3 gap-4 border-t border-slate-200 pt-4">
            {monthlyData.slice(-1).map((d) => (
              <div key="summary">
                <p className="text-sm text-slate-500">This Month</p>
                <p className="text-lg font-bold">{formatCurrency(d.revenue)}</p>
              </div>
            ))}
            <div>
              <p className="text-sm text-slate-500">New Patients</p>
              <p className="text-lg font-bold">167</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Churn Rate</p>
              <p className="text-lg font-bold">2.3% <Badge variant="success">Low</Badge></p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
