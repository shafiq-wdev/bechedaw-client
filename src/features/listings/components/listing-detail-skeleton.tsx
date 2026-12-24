import { Skeleton } from '@/components/ui/skeleton';

/** Loading placeholder that mirrors the public listing detail layout. */
export function ListingDetailSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="grid gap-8">
      <span className="sr-only">Loading listing details…</span>

      <div className="flex items-center gap-2" aria-hidden="true">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-4 rounded-full" />
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-4 rounded-full" />
        <Skeleton className="h-4 w-28" />
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="grid gap-6" aria-hidden="true">
          <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
          <div className="grid gap-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-4/5" />
            <Skeleton className="h-4 w-40" />
          </div>
          <div className="grid gap-2 rounded-2xl border border-border/80 bg-card p-5">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        </div>

        <div
          className="grid gap-5 rounded-2xl border border-border/90 bg-card p-5 shadow-soft sm:p-6"
          aria-hidden="true"
        >
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-12 w-40" />
          <div className="grid gap-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <div className="flex items-center gap-3 border-t border-border/70 pt-5">
            <Skeleton className="size-12 rounded-full" />
            <div className="grid flex-1 gap-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <Skeleton className="h-12 w-full rounded-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </div>

      <div className="grid gap-4 border-t border-border/70 pt-10" aria-hidden="true">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-4 w-64" />
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    </div>
  );
}
