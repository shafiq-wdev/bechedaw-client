import type { ReactNode } from 'react';
import { ProductCard } from '@/components/listings/product-card';
import type { ProductCardData } from '@/types/listing';
import { cn } from '@/lib/utils/cn';

interface ProductGridProps {
  items: readonly ProductCardData[];
  /** Rendered when `items` is empty. */
  emptyState?: ReactNode;
  className?: string;
  columns?: 3 | 4;
  priorityCount?: number;
}

/** Equal-height responsive listing grid (UI-05). */
export function ProductGrid({
  items,
  emptyState,
  className,
  columns = 4,
  priorityCount = 0,
}: ProductGridProps) {
  if (items.length === 0) {
    return <>{emptyState ?? null}</>;
  }

  return (
    <div
      data-slot="product-grid"
      className={cn(
        'grid gap-5 sm:grid-cols-2',
        columns === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4',
        className,
      )}
    >
      {items.map((item, index) => (
        <ProductCard key={item.id} listing={item} priority={index < priorityCount} />
      ))}
    </div>
  );
}
