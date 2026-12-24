'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

interface PaginationControlsProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

/**
 * Button-based pagination for client-fetched lists where every page is loaded
 * through the backend API (as opposed to `PaginationNav`, which builds links).
 */
export function PaginationControls({
  page,
  totalPages,
  onPageChange,
  disabled = false,
  ariaLabel = 'Pagination',
  className,
}: PaginationControlsProps) {
  if (totalPages <= 1) {
    return null;
  }

  const safeTotal = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotal);
  const canGoPrevious = safePage > 1 && !disabled;
  const canGoNext = safePage < safeTotal && !disabled;

  return (
    <nav
      aria-label={ariaLabel}
      className={cn('flex flex-wrap items-center justify-center gap-3', className)}
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onPageChange(safePage - 1)}
        disabled={!canGoPrevious}
      >
        <ChevronLeft aria-hidden="true" />
        Previous
      </Button>
      <p className="min-w-28 text-center text-sm font-medium text-muted-foreground">
        Page {safePage} of {safeTotal}
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onPageChange(safePage + 1)}
        disabled={!canGoNext}
      >
        Next
        <ChevronRight aria-hidden="true" />
      </Button>
    </nav>
  );
}
