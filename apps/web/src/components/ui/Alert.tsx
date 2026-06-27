import { HTMLAttributes } from 'react';
import { AlertCircle, CheckCircle, Info, XCircle, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  onDismiss?: () => void;
}

const variants = {
  info: {
    container: 'border-accent-200 bg-accent-50 text-accent-900',
    icon: Info,
    iconColor: 'text-accent-600',
  },
  success: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    icon: CheckCircle,
    iconColor: 'text-emerald-600',
  },
  warning: {
    container: 'border-amber-200 bg-amber-50 text-amber-900',
    icon: AlertCircle,
    iconColor: 'text-amber-600',
  },
  error: {
    container: 'border-red-200 bg-red-50 text-red-900',
    icon: XCircle,
    iconColor: 'text-red-600',
  },
};

export function Alert({ variant = 'info', title, children, className, onDismiss, ...props }: AlertProps) {
  const config = variants[variant];
  const Icon = config.icon;

  return (
    <div
      role="alert"
      className={cn('flex gap-3 rounded-lg border p-4', config.container, className)}
      {...props}
    >
      <Icon className={cn('h-5 w-5 shrink-0', config.iconColor)} />
      <div className="flex-1">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className={cn('text-sm', title && 'mt-1')}>{children}</div>}
      </div>
      {onDismiss && (
        <button onClick={onDismiss} className="shrink-0 opacity-60 hover:opacity-100" aria-label="Dismiss">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
