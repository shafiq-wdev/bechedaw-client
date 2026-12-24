import { CircleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getApiErrorMessage } from '@/lib/api/form-errors';
import { cn } from '@/lib/utils/cn';

interface InlineErrorProps {
  title?: string;
  error?: unknown;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

/** Compact inline error panel for sections that sit beside other content. */
export function InlineError({
  title = 'Could not load this section',
  error,
  message,
  onRetry,
  retryLabel = 'Try again',
  className,
}: InlineErrorProps) {
  const detail =
    message ??
    getApiErrorMessage(error, 'Something went wrong while loading this data. Please try again.');

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col gap-3 rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-sm sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        <CircleAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
        <div className="grid gap-0.5">
          <p className="font-semibold text-foreground">{title}</p>
          <p className="leading-relaxed text-muted-foreground">{detail}</p>
        </div>
      </div>
      {onRetry ? (
        <Button type="button" variant="outline" size="sm" onClick={onRetry} className="shrink-0">
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}
