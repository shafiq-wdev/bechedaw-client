import { ProductCardSkeleton } from '@/components/listings/product-card';
import { Skeleton } from '@/components/ui/skeleton';

const SKELETON_CARD_COUNT = 8;

/** Loading placeholder that mirrors the browse hero, filters and result grid. */
export function ListingsBrowseSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading listings…</span>

      <div className="border-b border-border/70 bg-secondary/40">
        <div className="page-container grid gap-6 py-14 sm:py-20 lg:py-24" aria-hidden="true">
          <Skeleton className="h-3 w-32" />
          <div className="grid max-w-3xl gap-4">
            <Skeleton className="h-12 w-full max-w-2xl" />
            <Skeleton className="h-5 w-full max-w-xl" />
            <Skeleton className="h-5 w-3/4 max-w-lg" />
          </div>
          <div className="flex max-w-2xl gap-2">
            <Skeleton className="h-11 flex-1 rounded-xl" />
            <Skeleton className="h-11 w-24 rounded-full" />
          </div>
        </div>
      </div>

      <div className="page-container section-y grid gap-8" aria-hidden="true">
        <div className="grid gap-6 rounded-2xl border border-border/90 bg-card p-6 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-9 w-28 rounded-full" />
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="grid gap-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-11 w-full rounded-xl" />
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-3">
          <Skeleton className="h-9 w-56" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      </div>
    </div>
  );
}
