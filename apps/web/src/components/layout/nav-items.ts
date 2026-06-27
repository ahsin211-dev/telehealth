import {
  LayoutDashboard,
  ClipboardList,
  FileText,
  ShieldCheck,
  PenLine,
  Calendar,
  MessageSquare,
  Package,
  CreditCard,
  User,
  Users,
  ListOrdered,
  Stethoscope,
  Clock,
  Building2,
  Pill,
  Headphones,
  BarChart3,
  Scale,
  Webhook,
  Settings,
} from 'lucide-react';
import type { SidebarItem } from './Sidebar';

export const patientNavItems: SidebarItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/onboarding', label: 'Onboarding', icon: ClipboardList },
  { href: '/intake', label: 'Intake', icon: FileText },
  { href: '/eligibility', label: 'Eligibility', icon: ShieldCheck },
  { href: '/consent', label: 'Consent', icon: PenLine },
  { href: '/appointments', label: 'Appointments', icon: Calendar },
  { href: '/messages', label: 'Messages', icon: MessageSquare },
  { href: '/orders', label: 'Orders', icon: Package },
  { href: '/subscription', label: 'Subscription', icon: CreditCard },
  { href: '/account', label: 'Account', icon: User },
];

export const providerNavItems: SidebarItem[] = [
  { href: '/provider/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/provider/queue', label: 'Queue', icon: ListOrdered },
  { href: '/provider/schedule', label: 'Schedule', icon: Clock },
  { href: '/provider/messages', label: 'Messages', icon: MessageSquare },
];

export const adminNavItems: SidebarItem[] = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/patients', label: 'Patients', icon: Users },
  { href: '/admin/providers', label: 'Providers', icon: Stethoscope },
  { href: '/admin/pharmacies', label: 'Pharmacies', icon: Building2 },
  { href: '/admin/prescriptions', label: 'Prescriptions', icon: Pill },
  { href: '/admin/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { href: '/admin/support', label: 'Support', icon: Headphones },
  { href: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { href: '/admin/compliance', label: 'Compliance', icon: Scale },
  { href: '/admin/webhooks', label: 'Webhooks', icon: Webhook },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];
