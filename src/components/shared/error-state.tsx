'use client';

import Link from 'next/link';
import { CircleAlert, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getApiErrorMessage } from '@/lib/api/form-errors';
import { cn } from '@/lib/utils/cn';

interface ErrorStateProps {
  title?: string;
  description?: string;
  /** Optional thrown value; safe API messages are surfaced, others get `description`. */
  error?: unknown;
  onRetry?: () => void;
  retryLabel?: string;
  homeHref?: string;
  homeLabel?: string;
  className?: string;
}

/** Reusable error panel for failed queries, route boundaries and invalid states. */
export function ErrorState({
  title = 'Something went sideways',
  description = 'We could not load this right now. Please try again in a moment.',
  error,
  onRetry,
  retryLabel = 'Try again',
  homeHref,
  homeLabel = 'Back to home',
  className,
}: ErrorStateProps) {
  const detail = error === undefined ? null : getApiErrorMessage(error, description);

  return (
    <div
      role="alert"
      data-slot="error-state"
      className={cn(
        'flex flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-card px-6 py-12 text-center shadow-soft',
        className,
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <CircleAlert className="size-5" aria-hidden="true" />
      </span>
      <div className="grid max-w-md gap-1.5">
        <h2 className="font-display text-2xl leading-tight tracking-[-0.015em]">{title}</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{detail ?? description}</p>
      </div>
      {onRetry || homeHref ? (
        <div className="mt-1 flex flex-wrap justify-center gap-2">
          {onRetry ? (
            <Button type="button" onClick={onRetry}>
              <RefreshCw aria-hidden="true" />
              {retryLabel}
            </Button>
          ) : null}
          {homeHref ? (
            <Button asChild variant={onRetry ? 'outline' : 'default'}>
              <Link href={homeHref}>{homeLabel}</Link>
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
