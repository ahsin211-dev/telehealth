'use client';

import { UserRole } from '@telehealth/shared';
import { useRequireAuth } from '@/lib/auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { providerNavItems } from '@/components/layout/nav-items';
import { LoadingPage } from '@/components/ui/LoadingSpinner';

export default function ProviderLayout({ children }: { children: React.ReactNode }) {
  const { isLoading } = useRequireAuth([UserRole.PROVIDER]);

  if (isLoading) return <LoadingPage message="Loading provider portal..." />;

  return (
    <DashboardLayout
      sidebarItems={providerNavItems}
      portalTitle="Provider Portal"
      portalSubtitle="Clinical workspace"
    >
      {children}
    </DashboardLayout>
  );
}
