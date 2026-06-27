'use client';

import { UserRole } from '@telehealth/shared';
import { useRequireAuth } from '@/lib/auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { patientNavItems } from '@/components/layout/nav-items';
import { LoadingPage } from '@/components/ui/LoadingSpinner';

export default function PatientLayout({ children }: { children: React.ReactNode }) {
  const { isLoading } = useRequireAuth([UserRole.PATIENT]);

  if (isLoading) return <LoadingPage message="Loading your portal..." />;

  return (
    <DashboardLayout
      sidebarItems={patientNavItems}
      portalTitle="Patient Portal"
      portalSubtitle="Your health journey"
    >
      {children}
    </DashboardLayout>
  );
}
