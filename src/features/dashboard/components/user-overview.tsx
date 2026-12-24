'use client';

import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  Bookmark,
  MessageSquareText,
  Package,
  ReceiptText,
  Wallet,
} from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { InlineError } from '@/components/shared/inline-error';
import { StarRating } from '@/components/shared/star-rating';
import { ThumbnailImage } from '@/components/shared/thumbnail-image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { OrderSummaryCard } from '@/features/orders/components/order-summary-card';
import { useBuyerOrders } from '@/features/orders/hooks';
import { formatOrderReference } from '@/features/orders/presentation';
import { useMyReviews } from '@/features/reviews/hooks';
import { useMyProfile } from '@/features/users/hooks';
import { formatDate } from '@/lib/utils/format';
import { DashboardPageHeader } from './dashboard-page-header';

interface MetricCardProps {
  readonly label: string;
  readonly icon: LucideIcon;
  readonly value: string | null;
  readonly caption: string;
  readonly loading?: boolean;
  readonly footnote?: string;
}

function MetricCard({ label, icon: Icon, value, caption, loading, footnote }: MetricCardProps) {
  return (
    <Card className="gap-3 p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
          {label}
        </p>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      {loading ? (
        <>
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-3 w-4/5" />
        </>
      ) : (
        <>
          <p className="font-display text-3xl leading-none font-semibold tracking-[-0.02em]">
            {value ?? '—'}
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">{caption}</p>
          {footnote ? (
            <p className="text-xs leading-relaxed text-muted-foreground/80">{footnote}</p>
          ) : null}
        </>
      )}
    </Card>
  );
}

function RecentOrdersSkeleton() {
  return (
    <div className="grid gap-3" aria-hidden="true">
      {Array.from({ length: 2 }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 rounded-2xl border border-border/80 bg-card p-4"
        >
          <Skeleton className="size-16 rounded-xl" />
          <div className="grid flex-1 gap-2">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-1/4" />
          </div>
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>
      ))}
    </div>
  );
}

function RecentReviewsSkeleton() {
  return (
    <div className="grid gap-3" aria-hidden="true">
      {Array.from({ length: 2 }, (_, index) => (
        <div key={index} className="grid gap-2 rounded-2xl border border-border/80 bg-card p-4">
          <div className="flex items-center gap-3">
            <Skeleton className="size-12 rounded-xl" />
            <div className="grid flex-1 gap-1.5">
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="h-3 w-1/4" />
            </div>
          </div>
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-3/4" />
        </div>
      ))}
    </div>
  );
}

/** Buyer overview (ORD-02, WISH-02) built from live profile, orders and review APIs. */
export function UserOverview() {
  const profileQuery = useMyProfile();
  const ordersQuery = useBuyerOrders({ sort: 'newest', page: 1, limit: 5 });
  const reviewsQuery = useMyReviews({ sort: 'newest', page: 1, limit: 3 });

  const profile = profileQuery.data;
  const orders = ordersQuery.data;
  const reviews = reviewsQuery.data;

  const ordersTotal = orders?.meta.total;
  const reviewsTotal = reviews?.meta.total;
  const wishlistCount = profile?.wishlistCount;

  return (
    <div className="grid gap-7">
      <DashboardPageHeader
        eyebrow="Overview"
        title={profile ? `Welcome back, ${profile.name.split(' ')[0]}` : 'Welcome back'}
        description="Track your orders, share reviews and keep an eye on saved finds from one place."
        actions={
          <Button asChild variant="outline">
            <Link href="/listings">
              Browse listings
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      <section aria-label="Account summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total orders"
          icon={Package}
          loading={ordersQuery.isPending}
          value={ordersTotal !== undefined ? ordersTotal.toLocaleString('en-US') : null}
          caption={
            ordersQuery.isError && ordersTotal === undefined
              ? 'Orders could not be loaded right now.'
              : ordersTotal === 0
                ? 'No orders placed yet.'
                : 'Orders placed across your account.'
          }
        />
        <MetricCard
          label="Total amount spent"
          icon={Wallet}
          value={null}
          caption="Not available yet."
          footnote="The dashboard summary endpoint isn't available, so totals aren't estimated from partial order lists."
        />
        <MetricCard
          label="Reviews written"
          icon={MessageSquareText}
          loading={reviewsQuery.isPending}
          value={reviewsTotal !== undefined ? reviewsTotal.toLocaleString('en-US') : null}
          caption={
            reviewsQuery.isError && reviewsTotal === undefined
              ? 'Reviews could not be loaded right now.'
              : reviewsTotal === 0
                ? 'Review delivered orders to help other buyers.'
                : 'Reviews shared after delivered orders.'
          }
        />
        <MetricCard
          label="Wishlist count"
          icon={Bookmark}
          loading={profileQuery.isPending}
          value={wishlistCount !== undefined ? wishlistCount.toLocaleString('en-US') : null}
          caption={
            profileQuery.isError && wishlistCount === undefined
              ? 'Wishlist count could not be loaded right now.'
              : 'Items saved to your wishlist.'
          }
          footnote="Wishlist management isn't available in this build yet."
        />
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <Card className="gap-4">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle>Recent orders</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Your latest purchases and their current status.
              </p>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/user/orders">
                View all
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="grid gap-3">
            {ordersQuery.isPending ? (
              <RecentOrdersSkeleton />
            ) : ordersQuery.isError && orders === undefined ? (
              <InlineError
                title="Recent orders could not be loaded"
                error={ordersQuery.error}
                onRetry={() => void ordersQuery.refetch()}
              />
            ) : ordersQuery.isError ? (
              <InlineError
                title="Recent orders could not be refreshed"
                error={ordersQuery.error}
                onRetry={() => void ordersQuery.refetch()}
              />
            ) : orders !== undefined && orders.data.length === 0 ? (
              <EmptyState
                icon={ReceiptText}
                title="No orders yet"
                description="When you place your first order, it will show up here with delivery and payment updates."
                action={
                  <Button asChild>
                    <Link href="/listings">Browse listings</Link>
                  </Button>
                }
                className="bg-card/60"
              />
            ) : orders !== undefined ? (
              <div className="grid gap-3">
                {orders.data.map((order) => (
                  <OrderSummaryCard key={order.id} order={order} />
                ))}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="gap-4">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle>Recent reviews</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Feedback you have shared with sellers.
              </p>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/user/reviews">
                View all
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="grid gap-3">
            {reviewsQuery.isPending ? (
              <RecentReviewsSkeleton />
            ) : reviewsQuery.isError && reviews === undefined ? (
              <InlineError
                title="Recent reviews could not be loaded"
                error={reviewsQuery.error}
                onRetry={() => void reviewsQuery.refetch()}
              />
            ) : reviewsQuery.isError ? (
              <InlineError
                title="Recent reviews could not be refreshed"
                error={reviewsQuery.error}
                onRetry={() => void reviewsQuery.refetch()}
              />
            ) : reviews !== undefined && reviews.data.length === 0 ? (
              <EmptyState
                icon={MessageSquareText}
                title="No reviews yet"
                description="Once a delivered order is complete, you can rate the seller and share how it went."
                action={
                  <Button asChild variant="outline">
                    <Link href="/dashboard/user/orders">View orders</Link>
                  </Button>
                }
                className="bg-card/60"
              />
            ) : reviews !== undefined ? (
              <div className="grid gap-3">
                {reviews.data.map((review) => (
                  <article
                    key={review.id}
                    className="grid gap-2.5 rounded-2xl border border-border/80 bg-card p-4 shadow-soft"
                  >
                    <div className="flex items-start gap-3">
                      <ThumbnailImage
                        src={review.listing.image}
                        alt={review.listing.title}
                        className="size-12 rounded-xl"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{review.listing.title}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {formatOrderReference(review.orderId)} · {formatDate(review.createdAt)}
                        </p>
                        <StarRating rating={review.rating} size="sm" className="mt-1" />
                      </div>
                    </div>
                    {review.comment ? (
                      <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                        {review.comment}
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground italic">
                        Rated without a written comment.
                      </p>
                    )}
                  </article>
                ))}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
