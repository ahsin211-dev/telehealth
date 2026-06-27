'use client';

import { api } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Shield } from 'lucide-react';

export default function AdminCompliancePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Compliance</h1>
        <p className="mt-1 text-surface-500">HIPAA compliance monitoring and audit logs.</p>
      </div>

      <PageState load={() => api.getAdminCompliance()}>
        {(compliance) => (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: 'HIPAA status', value: (compliance.hipaaStatus as string) || 'Compliant', variant: 'success' as const },
                { label: 'Audit events (24h)', value: String((compliance.auditEvents24h as number) ?? 0), variant: 'info' as const },
                { label: 'PHI access events', value: String((compliance.phiAccessEvents as number) ?? 0), variant: 'warning' as const },
              ].map((item) => (
                <Card key={item.label}>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <Shield className="h-8 w-8 text-brand-600" />
                      <div>
                        <p className="text-sm text-surface-500">{item.label}</p>
                        <Badge variant={item.variant} className="mt-1">{item.value}</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card>
              <CardHeader><CardTitle>Recent audit events</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm text-surface-600">
                  {(compliance.recentEvents as string) || 'No recent compliance events to display.'}
                </p>
              </CardContent>
            </Card>
          </>
        )}
      </PageState>
    </div>
  );
}
