import { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
}

const variants = {
  default: 'bg-primary-100 text-primary-800',
  success: 'bg-emerald-100 text-emerald-800',
  warning: 'bg-amber-100 text-amber-800',
  danger: 'bg-red-100 text-red-800',
  info: 'bg-accent-100 text-accent-800',
  neutral: 'bg-slate-100 text-slate-700',
};

export function Badge({ className, variant = 'default', children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export function statusToBadgeVariant(
  status: string,
): 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
  const s = status.toLowerCase();
  if (['active', 'completed', 'approved', 'signed', 'delivered', 'succeeded', 'confirmed'].includes(s)) {
    return 'success';
  }
  if (['pending', 'processing', 'trialing', 'scheduled', 'in_progress', 'awaiting_review'].includes(s)) {
    return 'warning';
  }
  if (['cancelled', 'rejected', 'failed', 'suspended', 'revoked', 'no_show'].includes(s)) {
    return 'danger';
  }
  if (['assigned', 'shipped', 'submitted'].includes(s)) {
    return 'info';
  }
  return 'neutral';
}
