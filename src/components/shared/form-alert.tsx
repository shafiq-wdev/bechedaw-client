import type { ReactNode } from 'react';
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export type FormAlertVariant = 'error' | 'warning' | 'success' | 'info';

const VARIANT_STYLES: Record<FormAlertVariant, string> = {
  error: 'border-destructive/25 bg-destructive/8 [&_svg]:text-destructive',
  warning: 'border-warning/30 bg-warning-soft [&_svg]:text-warning',
  success: 'border-success/25 bg-success-soft [&_svg]:text-success',
  info: 'border-primary/15 bg-secondary/70 [&_svg]:text-primary',
};

const VARIANT_ICONS: Record<FormAlertVariant, typeof Info> = {
  error: CircleAlert,
  warning: TriangleAlert,
  success: CircleCheck,
  info: Info,
};

interface FormAlertProps {
  variant?: FormAlertVariant;
  title?: string;
  /** Message body. Ignored when `children` is provided. */
  message?: string;
  children?: ReactNode;
  className?: string;
}

/**
 * Inline form-level feedback banner. Errors use `role="alert"`; other variants
 * announce politely. Messages set by `applyApiErrorToForm` render here.
 */
export function FormAlert({
  variant = 'error',
  title,
  message,
  children,
  className,
}: FormAlertProps) {
  const body = children ?? message;
  const Icon = VARIANT_ICONS[variant];

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      data-slot="form-alert"
      data-variant={variant}
      className={cn(
        'flex items-start gap-3 rounded-xl border px-3.5 py-3 text-sm text-foreground',
        VARIANT_STYLES[variant],
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="grid gap-0.5 leading-relaxed">
        {title ? <p className="font-semibold">{title}</p> : null}
        {body ? <div className="text-foreground/80">{body}</div> : null}
      </div>
    </div>
  );
}
