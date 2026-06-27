'use client';

import { UserRole } from '@telehealth/shared';
import { useRequireAuth } from '@/lib/auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { adminNavItems } from '@/components/layout/nav-items';
import { LoadingPage } from '@/components/ui/LoadingSpinner';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isLoading } = useRequireAuth([UserRole.ADMIN, UserRole.SUPPORT]);

  if (isLoading) return <LoadingPage message="Loading admin portal..." />;

  return (
    <DashboardLayout
      sidebarItems={adminNavItems}
      portalTitle="Admin Portal"
      portalSubtitle="Platform management"
    >
      {children}
    </DashboardLayout>
  );
}
