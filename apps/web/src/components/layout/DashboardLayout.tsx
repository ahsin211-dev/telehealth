'use client';

import { type ReactNode } from 'react';
import { LogOut, Bell } from 'lucide-react';
import { Sidebar, type SidebarItem } from './Sidebar';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/auth';
import { getInitials } from '@/lib/utils';

interface DashboardLayoutProps {
  children: ReactNode;
  sidebarItems: SidebarItem[];
  portalTitle: string;
  portalSubtitle?: string;
}

export function DashboardLayout({
  children,
  sidebarItems,
  portalTitle,
  portalSubtitle,
}: DashboardLayoutProps) {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-surface-50">
      <div className="hidden lg:block">
        <Sidebar items={sidebarItems} title={portalTitle} subtitle={portalSubtitle} />
      </div>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-surface-200 bg-white px-4 lg:px-8">
          <div className="lg:hidden">
            <p className="text-sm font-semibold text-brand-700">{portalTitle}</p>
          </div>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" aria-label="Notifications">
              <Bell className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-3 border-l border-surface-200 pl-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                {getInitials(user?.firstName, user?.lastName)}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-surface-900">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-surface-500">{user?.email}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => logout()} aria-label="Sign out">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
