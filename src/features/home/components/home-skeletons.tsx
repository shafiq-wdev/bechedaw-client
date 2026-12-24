import { ProductCardSkeleton } from '@/components/listings/product-card';
import { Skeleton } from '@/components/ui/skeleton';

const SKELETON_CATEGORY_COUNT = 6;
const SKELETON_LISTING_COUNT = 4;

/** Loading placeholder that mirrors the category tile grid (HOME-09). */
export function CategoryGridSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading popular categories…</span>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {Array.from({ length: SKELETON_CATEGORY_COUNT }, (_, index) => (
          <div
            key={index}
            data-slot="category-card-skeleton"
            className="flex flex-col gap-4 rounded-2xl border border-border/90 bg-card p-5 shadow-soft"
          >
            <div className="flex items-start justify-between gap-3">
              <Skeleton className="size-12 rounded-xl" />
              <Skeleton className="size-9 rounded-full" />
            </div>
            <div className="grid gap-2">
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Loading placeholder shown while featured listings load (HOME-07). */
export function FeaturedListingsSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading featured listings…</span>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-hidden="true">
        {Array.from({ length: SKELETON_LISTING_COUNT }, (_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}
