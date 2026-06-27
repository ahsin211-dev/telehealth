'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SidebarItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface SidebarProps {
  items: SidebarItem[];
  title: string;
  subtitle?: string;
}

export function Sidebar({ items, title, subtitle }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-64 flex-col border-r border-surface-200 bg-white">
      <div className="border-b border-surface-100 px-6 py-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">{title}</p>
        {subtitle && <p className="mt-0.5 text-sm text-surface-500">{subtitle}</p>}
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-4" aria-label={`${title} navigation`}>
        {items.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-surface-600 hover:bg-surface-50 hover:text-surface-900',
              )}
            >
              <Icon className={cn('h-4 w-4', isActive ? 'text-brand-600' : 'text-surface-400')} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
