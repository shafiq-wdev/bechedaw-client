'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, MessageSquareText } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { InlineError } from '@/components/shared/inline-error';
import { PaginationControls } from '@/components/shared/pagination-controls';
import { StarRating } from '@/components/shared/star-rating';
import { ThumbnailImage } from '@/components/shared/thumbnail-image';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { formatOrderReference } from '@/features/orders/presentation';
import { useMyReviews } from '@/features/reviews/hooks';
import { formatDate } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import { DashboardPageHeader } from './dashboard-page-header';

const REVIEWS_PAGE_SIZE = 10;

function ReviewsSkeleton() {
  return (
    <div className="grid gap-4" aria-hidden="true">
      {Array.from({ length: 3 }, (_, index) => (
        <div
          key={index}
          className="grid gap-3 rounded-2xl border border-border/90 bg-card p-5 shadow-soft"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="size-14 rounded-xl" />
            <div className="grid flex-1 gap-2">
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="h-3 w-1/4" />
            </div>
            <Skeleton className="h-4 w-24" />
          </div>
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      ))}
    </div>
  );
}

/** Buyer reviews list with server-side sorting and pagination (ORD-08). */
export function ReviewsListView() {
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);

  const reviewsQuery = useMyReviews({ sort, page, limit: REVIEWS_PAGE_SIZE });
  const data = reviewsQuery.data;
  const totalPages = data?.meta.totalPages ?? 0;
  const pageOutOfRange =
    data !== undefined &&
    data.data.length === 0 &&
    page > 1 &&
    (totalPages === 0 || page > totalPages);
  const recoveryPage = totalPages > 0 ? totalPages : 1;

  const handleSortChange = (value: string) => {
    setSort(value === 'oldest' ? 'oldest' : 'newest');
    setPage(1);
  };

  return (
    <div className="grid gap-6">
      <DashboardPageHeader
        eyebrow="Reviews"
        title="My Reviews"
        description="Feedback you have shared after delivered orders. Reviews help other buyers shop with confidence."
        actions={
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link href="/dashboard/user/orders">
              View orders
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      <div className="flex flex-col gap-3 rounded-2xl border border-border/90 bg-card p-4 shadow-soft sm:flex-row sm:items-end sm:justify-between sm:p-5">
        <p className="text-sm text-muted-foreground">
          {data === undefined
            ? 'Loading your reviews…'
            : data.meta.total === 0
              ? 'No reviews submitted yet.'
              : `${data.meta.total} ${data.meta.total === 1 ? 'review' : 'reviews'} submitted`}
        </p>
        <div className="grid w-full gap-2 sm:w-48">
          <Label htmlFor="reviews-sort">Sort reviews</Label>
          <Select value={sort} onValueChange={handleSortChange}>
            <SelectTrigger id="reviews-sort">
              <SelectValue placeholder="Newest first" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="oldest">Oldest first</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {reviewsQuery.isPending ? (
        <ReviewsSkeleton />
      ) : reviewsQuery.isError && data === undefined ? (
        <ErrorState
          title="Reviews could not be loaded"
          description="We could not load your reviews right now. Please try again in a moment."
          error={reviewsQuery.error}
          onRetry={() => void reviewsQuery.refetch()}
          retryLabel="Reload reviews"
        />
      ) : data !== undefined ? (
        <div className="grid gap-4">
          {reviewsQuery.isError ? (
            <InlineError
              title="Reviews could not be refreshed"
              error={reviewsQuery.error}
              onRetry={() => void reviewsQuery.refetch()}
            />
          ) : null}

          {data.data.length === 0 ? (
            <EmptyState
              icon={MessageSquareText}
              title={pageOutOfRange ? 'This page has no reviews' : 'No reviews yet'}
              description={
                pageOutOfRange
                  ? 'The page you opened is past the end of your submitted reviews.'
                  : 'After an order is delivered, you can rate the seller and share your experience from the order details page.'
              }
              action={
                pageOutOfRange ? (
                  <Button type="button" onClick={() => setPage(recoveryPage)}>
                    {totalPages > 0 ? 'Go to last page' : 'Go to first page'}
                  </Button>
                ) : (
                  <Button asChild>
                    <Link href="/dashboard/user/orders">Go to my orders</Link>
                  </Button>
                )
              }
              className="bg-card/70"
            />
          ) : (
            <>
              <div
                className={cn(
                  'grid gap-4 transition-opacity',
                  reviewsQuery.isFetching && 'opacity-65',
                )}
                aria-busy={reviewsQuery.isFetching}
              >
                {data.data.map((review) => (
                  <article
                    key={review.id}
                    className="grid gap-3 rounded-2xl border border-border/90 bg-card p-5 shadow-soft"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 items-center gap-3">
                        <ThumbnailImage
                          src={review.listing.image}
                          alt={review.listing.title}
                          className="size-14 rounded-xl"
                        />
                        <div className="min-w-0">
                          <h2 className="line-clamp-2 font-display text-lg leading-snug font-semibold tracking-[-0.01em]">
                            <Link
                              href={`/listings/${review.listing.id}`}
                              className="underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                              {review.listing.title}
                            </Link>
                          </h2>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Sold by {review.seller.businessName?.trim() || 'Marketplace seller'} ·{' '}
                            {formatDate(review.createdAt)}
                          </p>
                        </div>
                      </div>
                      <StarRating rating={review.rating} showValue size="md" />
                    </div>

                    {review.comment ? (
                      <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                        {review.comment}
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">
                        Rated without a written comment.
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
                      <span className="font-mono">
                        Order {formatOrderReference(review.orderId)}
                        {review.order ? ` · ${formatDate(review.order.createdAt)}` : ''}
                      </span>
                      {review.order ? (
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/dashboard/user/orders/${review.order.id}`}>
                            View order
                            <ArrowUpRight aria-hidden="true" />
                          </Link>
                        </Button>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>

              <PaginationControls
                page={data.meta.page}
                totalPages={data.meta.totalPages}
                onPageChange={setPage}
                disabled={reviewsQuery.isFetching}
                ariaLabel="Reviews pagination"
                className="pt-1"
              />
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
