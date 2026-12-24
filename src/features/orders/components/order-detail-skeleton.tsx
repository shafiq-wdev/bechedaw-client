import { Skeleton } from '@/components/ui/skeleton';

/** Loading skeleton for the buyer order detail page. */
export function OrderDetailSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="grid gap-6">
      <span className="sr-only">Loading order details…</span>
      <div className="grid gap-2.5" aria-hidden="true">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-4 w-48" />
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="grid gap-6" aria-hidden="true">
          <div className="grid gap-4 rounded-2xl border border-border/90 bg-card p-5">
            <Skeleton className="h-5 w-32" />
            <div className="flex gap-4">
              <Skeleton className="size-24 rounded-2xl" />
              <div className="grid flex-1 gap-2">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-4 w-1/4" />
              </div>
            </div>
          </div>
          <div className="grid gap-3 rounded-2xl border border-border/90 bg-card p-5">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-3/5" />
          </div>
          <div className="grid gap-3 rounded-2xl border border-border/90 bg-card p-5">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        </div>
        <div className="grid gap-6" aria-hidden="true">
          <div className="grid gap-3 rounded-2xl border border-border/90 bg-card p-5">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-9 w-32" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <div className="grid gap-3 rounded-2xl border border-border/90 bg-card p-5">
            <Skeleton className="h-5 w-24" />
            <div className="flex items-center gap-3">
              <Skeleton className="size-12 rounded-full" />
              <div className="grid flex-1 gap-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
          </div>
          <Skeleton className="h-12 w-full rounded-full" />
          <Skeleton className="h-12 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}
