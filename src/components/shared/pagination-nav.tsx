import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface PaginationNavProps {
  page: number;
  totalPages: number;
  /** Build the href for a 1-based page number. */
  buildHref: (page: number) => string;
  className?: string;
  ariaLabel?: string;
}

type PageItem = number | 'ellipsis-start' | 'ellipsis-end';

function getPageItems(current: number, total: number): PageItem[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const items: PageItem[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) {
    items.push('ellipsis-start');
  }
  for (let page = start; page <= end; page += 1) {
    items.push(page);
  }
  if (end < total - 1) {
    items.push('ellipsis-end');
  }
  items.push(total);
  return items;
}

const itemClass =
  'inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-semibold tracking-[-0.01em] transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none';

/** Accessible previous/next + numbered page links for server-driven lists. */
export function PaginationNav({
  page,
  totalPages,
  buildHref,
  className,
  ariaLabel = 'Pagination',
}: PaginationNavProps) {
  if (totalPages <= 1) {
    return null;
  }

  const safeCurrent = Math.min(Math.max(page, 1), totalPages);
  const hasPrevious = safeCurrent > 1;
  const hasNext = safeCurrent < totalPages;
  const items = getPageItems(safeCurrent, totalPages);

  return (
    <nav
      aria-label={ariaLabel}
      className={cn('flex flex-wrap items-center justify-center gap-2', className)}
    >
      {hasPrevious ? (
        <Link
          href={buildHref(safeCurrent - 1)}
          rel="prev"
          aria-label="Previous page"
          className={cn(
            itemClass,
            'gap-1.5 border border-border bg-card text-foreground shadow-soft hover:border-primary/30 hover:bg-secondary/60',
          )}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={cn(
            itemClass,
            'cursor-not-allowed gap-1.5 border border-border/70 bg-card/50 text-muted-foreground/60',
          )}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
        </span>
      )}

      <ol className="flex flex-wrap items-center justify-center gap-1.5">
        {items.map((item) => {
          if (typeof item !== 'number') {
            return (
              <li key={item} aria-hidden="true" className="px-1 text-sm text-muted-foreground">
                &hellip;
              </li>
            );
          }
          const active = item === safeCurrent;
          return (
            <li key={item}>
              <Link
                href={buildHref(item)}
                aria-current={active ? 'page' : undefined}
                aria-label={`Page ${item}`}
                className={cn(
                  itemClass,
                  active
                    ? 'bg-primary text-primary-foreground shadow-soft'
                    : 'border border-transparent text-foreground/75 hover:border-border hover:bg-card hover:text-foreground',
                )}
              >
                {item}
              </Link>
            </li>
          );
        })}
      </ol>

      {hasNext ? (
        <Link
          href={buildHref(safeCurrent + 1)}
          rel="next"
          aria-label="Next page"
          className={cn(
            itemClass,
            'gap-1.5 border border-border bg-card text-foreground shadow-soft hover:border-primary/30 hover:bg-secondary/60',
          )}
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={cn(
            itemClass,
            'cursor-not-allowed gap-1.5 border border-border/70 bg-card/50 text-muted-foreground/60',
          )}
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
