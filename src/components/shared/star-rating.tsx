import { Star } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface StarRatingProps {
  rating: number;
  /** Optional review count rendered beside the stars. */
  count?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<StarRatingProps['size']>, string> = {
  sm: 'size-3.5',
  md: 'size-4',
  lg: 'size-5',
};

/** Read-only star rating display with an accessible numeric label. */
export function StarRating({
  rating,
  count,
  size = 'md',
  showValue = false,
  className,
}: StarRatingProps) {
  const safeRating = Number.isFinite(rating) ? Math.min(5, Math.max(0, rating)) : 0;
  const rounded = Math.round(safeRating);
  const label =
    count === undefined
      ? `${safeRating.toFixed(1)} out of 5 stars`
      : `${safeRating.toFixed(1)} out of 5 stars from ${count} ${count === 1 ? 'review' : 'reviews'}`;

  return (
    <span
      role="img"
      aria-label={label}
      className={cn('inline-flex items-center gap-1.5 align-middle', className)}
    >
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <Star
            key={index}
            className={cn(
              SIZE_CLASSES[size],
              index < rounded ? 'fill-highlight text-highlight' : 'text-border',
            )}
            strokeWidth={1.8}
          />
        ))}
      </span>
      {showValue ? (
        <span className="text-sm font-semibold text-foreground" aria-hidden="true">
          {safeRating.toFixed(1)}
        </span>
      ) : null}
      {count !== undefined ? (
        <span className="text-xs text-muted-foreground" aria-hidden="true">
          ({count})
        </span>
      ) : null}
    </span>
  );
}
