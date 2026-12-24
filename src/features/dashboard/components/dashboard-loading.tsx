import { Skeleton } from '@/components/ui/skeleton';

interface DashboardLoadingProps {
  readonly label?: string;
  readonly rows?: number;
}

/** Loading skeleton that mirrors dashboard content panels. */
export function DashboardLoading({
  label = 'Loading dashboard…',
  rows = 3,
}: DashboardLoadingProps) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="grid gap-6">
      <span className="sr-only">{label}</span>
      <div className="grid gap-2.5" aria-hidden="true">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-28 w-full rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-3" aria-hidden="true">
        {Array.from({ length: rows }, (_, index) => (
          <Skeleton key={index} className="h-20 w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

/** Full-height gate shown while the dashboard session is being resolved. */
export function DashboardAuthLoading({
  label = 'Checking your session…',
}: {
  readonly label?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex min-h-dvh items-center justify-center bg-background px-4"
    >
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span
          className="size-5 animate-spin rounded-full border-2 border-primary/25 border-t-primary motion-reduce:animate-none"
          aria-hidden="true"
        />
        <span>{label}</span>
      </div>
    </div>
  );
}
