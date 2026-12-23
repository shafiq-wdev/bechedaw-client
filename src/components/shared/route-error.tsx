'use client';

import { ErrorState } from '@/components/shared/error-state';

interface RouteErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
  /** `root` adds a full-viewport wrapper; `public` sits inside the public shell. */
  scope?: 'root' | 'public';
}

/** Shared client error boundary body used by `app/error.tsx` and route groups. */
export function RouteError({ error, reset, scope = 'root' }: RouteErrorProps) {
  return (
    <div
      className={
        scope === 'root'
          ? 'flex min-h-dvh items-center justify-center bg-background px-4 py-16'
          : 'page-container section-y'
      }
    >
      <ErrorState
        className="mx-auto w-full max-w-xl"
        title="Something went sideways"
        description="An unexpected error interrupted this page. Try again — if it keeps happening, come back in a little while."
        onRetry={reset}
        retryLabel="Try again"
        homeHref="/"
      />
      {error.digest ? (
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Reference: <span className="font-mono">{error.digest}</span>
        </p>
      ) : null}
    </div>
  );
}
