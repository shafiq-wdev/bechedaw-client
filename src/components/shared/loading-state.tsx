import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface SpinnerProps {
  className?: string;
  label?: string;
}

/** Accessible loading spinner for inline and full-panel states. */
export function Spinner({ className, label = 'Loading' }: SpinnerProps) {
  return (
    <span role="status" aria-live="polite" className="inline-flex items-center justify-center">
      <LoaderCircle
        className={cn('size-5 animate-spin text-primary motion-reduce:animate-none', className)}
        aria-hidden="true"
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}

interface LoadingStateProps {
  label?: string;
  description?: string;
  className?: string;
}

/** Centered loading panel for route segments and data panels. */
export function LoadingState({
  label = 'Loading',
  description = 'Fetching the latest details for you.',
  className,
}: LoadingStateProps) {
  return (
    <div
      data-slot="loading-state"
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-2xl border border-border/70 bg-card/60 px-6 py-14 text-center',
        className,
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-secondary">
        <Spinner label={label} />
      </span>
      <div className="grid gap-1">
        <p className="font-display text-xl leading-tight">{label}</p>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>
    </div>
  );
}
