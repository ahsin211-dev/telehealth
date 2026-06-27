'use client';

import { api } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { BarChart3 } from 'lucide-react';

export default function AdminReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Reports</h1>
        <p className="mt-1 text-surface-500">Analytics and operational reports.</p>
      </div>

      <PageState load={() => api.getAdminReports()}>
        {(reports) => (
          <div className="grid gap-6 lg:grid-cols-2">
            {[
              { title: 'Patient growth', value: (reports.patientGrowth as string) || '—' },
              { title: 'Consultation volume', value: (reports.consultationVolume as string) || '—' },
              { title: 'Revenue trend', value: (reports.revenueTrend as string) || '—' },
              { title: 'Fulfillment rate', value: (reports.fulfillmentRate as string) || '—' },
            ].map((report) => (
              <Card key={report.title}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <BarChart3 className="h-4 w-4 text-brand-600" />
                    {report.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-surface-900">{report.value}</p>
                  <div className="mt-4 h-24 rounded-lg bg-gradient-to-r from-brand-50 to-brand-100 flex items-center justify-center text-sm text-surface-500">
                    Chart visualization
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </PageState>
    </div>
  );
}
