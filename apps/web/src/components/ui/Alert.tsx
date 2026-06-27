import { AlertCircle, CheckCircle, Info, AlertTriangle, X } from 'lucide-react';
import { type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const variants = {
  info: {
    container: 'bg-blue-50 border-blue-200 text-blue-800',
    icon: Info,
  },
  success: {
    container: 'bg-green-50 border-green-200 text-green-800',
    icon: CheckCircle,
  },
  warning: {
    container: 'bg-amber-50 border-amber-200 text-amber-800',
    icon: AlertTriangle,
  },
  error: {
    container: 'bg-red-50 border-red-200 text-red-800',
    icon: AlertCircle,
  },
};

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: keyof typeof variants;
  title?: string;
  onDismiss?: () => void;
}

export function Alert({ variant = 'info', title, children, onDismiss, className, ...props }: AlertProps) {
  const { container, icon: Icon } = variants[variant];

  return (
    <div
      role="alert"
      className={cn('flex gap-3 rounded-lg border p-4', container, className)}
      {...props}
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="flex-1">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className={cn('text-sm', title && 'mt-1')}>{children}</div>}
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="shrink-0 rounded p-1 hover:bg-black/5"
          aria-label="Dismiss alert"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
