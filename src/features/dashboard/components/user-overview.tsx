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
import { formatOrderReference } from '@/features/orders/presentation';
import { useMyProfile } from '@/features/users/hooks';
import { formatCurrency, formatDate } from '@/lib/utils/format';
import { useUserDashboardOverview } from '../hooks';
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

/** Buyer overview (ORD-02, WISH-02) built from the dashboard overview API. */
export function UserOverview() {
  const profileQuery = useMyProfile();
  const overviewQuery = useUserDashboardOverview();

  const profile = profileQuery.data;
  const overview = overviewQuery.data;
  const stats = overview?.stats;
  const recentOrders = overview?.recentOrders;
  const recentReviews = overview?.recentReviews;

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

      <section aria-label="Account summary" className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          label="Total orders"
          icon={Package}
          loading={overviewQuery.isPending}
          value={stats !== undefined ? stats.totalOrders.toLocaleString('en-US') : null}
          caption={
            overviewQuery.isError && stats === undefined
              ? 'Orders could not be loaded right now.'
              : stats?.totalOrders === 0
                ? 'No orders placed yet.'
                : 'Orders placed across your account.'
          }
        />
        <MetricCard
          label="Total amount spent"
          icon={Wallet}
          loading={overviewQuery.isPending}
          value={stats !== undefined ? formatCurrency(stats.totalAmountSpent, 'BDT') : null}
          caption={
            overviewQuery.isError && stats === undefined
              ? 'Total spending could not be loaded right now.'
              : stats?.totalAmountSpent === 0
                ? 'No paid orders yet.'
                : 'Total paid across your orders.'
          }
          footnote="Excludes unpaid, failed and refunded orders."
        />
        <MetricCard
          label="Wishlist count"
          icon={Bookmark}
          loading={overviewQuery.isPending}
          value={stats !== undefined ? stats.wishlistCount.toLocaleString('en-US') : null}
          caption={
            overviewQuery.isError && stats === undefined
              ? 'Wishlist count could not be loaded right now.'
              : stats?.wishlistCount === 0
                ? 'No saved items yet.'
                : 'Items saved to your wishlist.'
          }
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
            {overviewQuery.isPending ? (
              <RecentOrdersSkeleton />
            ) : overviewQuery.isError && recentOrders === undefined ? (
              <InlineError
                title="Recent orders could not be loaded"
                error={overviewQuery.error}
                onRetry={() => void overviewQuery.refetch()}
              />
            ) : overviewQuery.isError ? (
              <InlineError
                title="Recent orders could not be refreshed"
                error={overviewQuery.error}
                onRetry={() => void overviewQuery.refetch()}
              />
            ) : recentOrders !== undefined && recentOrders.length === 0 ? (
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
            ) : recentOrders !== undefined ? (
              <div className="grid gap-3">
                {recentOrders.map((order) => (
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
            {overviewQuery.isPending ? (
              <RecentReviewsSkeleton />
            ) : overviewQuery.isError && recentReviews === undefined ? (
              <InlineError
                title="Recent reviews could not be loaded"
                error={overviewQuery.error}
                onRetry={() => void overviewQuery.refetch()}
              />
            ) : overviewQuery.isError ? (
              <InlineError
                title="Recent reviews could not be refreshed"
                error={overviewQuery.error}
                onRetry={() => void overviewQuery.refetch()}
              />
            ) : recentReviews !== undefined && recentReviews.length === 0 ? (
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
            ) : recentReviews !== undefined ? (
              <div className="grid gap-3">
                {recentReviews.map((review) => (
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
