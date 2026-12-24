'use client';

import { useState } from 'react';
import { MessageSquareText } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { InlineError } from '@/components/shared/inline-error';
import { PaginationControls } from '@/components/shared/pagination-controls';
import { StarRating } from '@/components/shared/star-rating';
import { UserAvatar } from '@/components/shared/user-avatar';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import { useListingReviews } from '../hooks';

const REVIEWS_PAGE_SIZE = 5;

interface ListingReviewsSectionProps {
  readonly listingId: string;
}

function ReviewsSkeleton() {
  return (
    <div className="grid gap-4" aria-hidden="true">
      {Array.from({ length: 3 }, (_, index) => (
        <div
          key={index}
          className="grid gap-3 rounded-2xl border border-border/90 bg-card p-5 shadow-soft"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-full" />
            <div className="grid gap-1.5">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      ))}
    </div>
  );
}

/** Public buyer reviews for a listing with live backend sorting and pagination. */
export function ListingReviewsSection({ listingId }: ListingReviewsSectionProps) {
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);

  const reviewsQuery = useListingReviews(listingId, {
    sort,
    page,
    limit: REVIEWS_PAGE_SIZE,
  });

  const data = reviewsQuery.data;
  const summary = data?.meta.summary;

  return (
    <section
      id="reviews"
      aria-labelledby="listing-reviews-heading"
      className="grid gap-5 border-t border-border/70 pt-10"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow">Buyer feedback</p>
          <h2
            id="listing-reviews-heading"
            className="mt-2 font-display text-3xl leading-tight font-semibold tracking-[-0.02em] sm:text-4xl"
          >
            Reviews
          </h2>
          {summary !== undefined ? (
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              {summary.count > 0 ? (
                <StarRating rating={summary.average} count={summary.count} showValue size="md" />
              ) : (
                <span>No ratings yet</span>
              )}
              <span>
                {summary.count === 0
                  ? 'Reviews appear after buyers receive delivered orders.'
                  : `${summary.count} ${summary.count === 1 ? 'buyer review' : 'buyer reviews'} from delivered orders.`}
              </span>
            </div>
          ) : (
            <Skeleton className="mt-3 h-4 w-56" />
          )}
        </div>

        <div className="grid w-full gap-2 sm:w-48">
          <Label htmlFor="listing-reviews-sort">Sort reviews</Label>
          <Select
            value={sort}
            onValueChange={(value) => {
              setSort(value === 'oldest' ? 'oldest' : 'newest');
              setPage(1);
            }}
          >
            <SelectTrigger id="listing-reviews-sort">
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
          description="We could not load buyer reviews for this listing right now."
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
              title="No reviews yet"
              description="Buyers can leave a review after their order is marked as delivered. Check back once this item finds its second home."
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
                    className="rounded-2xl border border-border/90 bg-card p-5 shadow-soft"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <UserAvatar
                          name={review.reviewer.name}
                          image={review.reviewer.profileImage}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{review.reviewer.name}</p>
                          <p className="text-xs text-muted-foreground">
                            Buyer review · {formatDate(review.createdAt)}
                          </p>
                        </div>
                      </div>
                      <StarRating rating={review.rating} size="sm" />
                    </div>

                    {review.comment ? (
                      <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                        {review.comment}
                      </p>
                    ) : (
                      <p className="mt-4 text-sm text-muted-foreground italic">
                        Rated without a written comment.
                      </p>
                    )}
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
    </section>
  );
}
