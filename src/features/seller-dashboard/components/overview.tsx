'use client';

import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  BarChart3,
  Clock3,
  PackageSearch,
  Plus,
  ReceiptText,
  Truck,
  Wallet,
} from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { InlineError } from '@/components/shared/inline-error';
import { ThumbnailImage } from '@/components/shared/thumbnail-image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { DashboardPageHeader } from '@/features/dashboard/components/dashboard-page-header';
import { OrderStatusBadge, PaymentStatusBadge } from '@/features/orders/components/order-badges';
import { useMyProfile } from '@/features/users/hooks';
import { formatCurrency, formatDate } from '@/lib/utils/format';
import { useSellerListings, useSellerOrders } from '../hooks';
import { formatSellerOrderReference } from '../presentation';
import { SellerListingStatusBadge } from './listing-status-badge';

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

function RecentRowsSkeleton() {
  return (
    <div className="grid gap-3" aria-hidden="true">
      {Array.from({ length: 3 }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 rounded-2xl border border-border/80 bg-card p-4"
        >
          <Skeleton className="size-14 rounded-xl" />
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

/** Seller overview built from live listing and sales list endpoints (SD-01). */
export function SellerOverview() {
  const profileQuery = useMyProfile();
  const recentListingsQuery = useSellerListings({ sort: 'newest', page: 1, limit: 5 });
  const pendingListingsQuery = useSellerListings({
    status: 'pending',
    page: 1,
    limit: 1,
  });
  const recentSalesQuery = useSellerOrders({ sort: 'newest', page: 1, limit: 5 });
  const readyToShipQuery = useSellerOrders({
    status: 'confirmed',
    paymentStatus: 'paid',
    page: 1,
    limit: 1,
  });

  const profile = profileQuery.data;
  const recentListings = recentListingsQuery.data;
  const recentSales = recentSalesQuery.data;

  const listingsTotal = recentListings?.meta.total;
  const pendingTotal = pendingListingsQuery.data?.meta.total;
  const salesTotal = recentSales?.meta.total;
  const readyToShipTotal = readyToShipQuery.data?.meta.total;

  return (
    <div className="grid gap-7">
      <DashboardPageHeader
        eyebrow="Overview"
        title={profile ? `Welcome back, ${profile.name.split(' ')[0]}` : 'Welcome back'}
        description="Manage your listings, keep sales moving and stay on top of orders that need shipping."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/dashboard/seller/sales">
                View sales
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/seller/listings/create">
                <Plus aria-hidden="true" />
                Add listing
              </Link>
            </Button>
          </>
        }
      />

      <section aria-label="Seller summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard
          label="Total listings"
          icon={PackageSearch}
          loading={recentListingsQuery.isPending}
          value={listingsTotal !== undefined ? listingsTotal.toLocaleString('en-US') : null}
          caption={
            recentListingsQuery.isError && listingsTotal === undefined
              ? 'Listings could not be loaded right now.'
              : listingsTotal === 0
                ? 'No listings created yet.'
                : 'Listings across your seller account.'
          }
        />
        <MetricCard
          label="Pending review"
          icon={Clock3}
          loading={pendingListingsQuery.isPending}
          value={pendingTotal !== undefined ? pendingTotal.toLocaleString('en-US') : null}
          caption={
            pendingListingsQuery.isError && pendingTotal === undefined
              ? 'Pending listings could not be loaded right now.'
              : pendingTotal === 0
                ? 'Nothing waiting for moderation.'
                : 'Listings waiting for admin review.'
          }
          footnote={
            pendingTotal !== undefined && pendingTotal > 0
              ? 'Pending listings are hidden from buyers until approved.'
              : undefined
          }
        />
        <MetricCard
          label="Total sales"
          icon={ReceiptText}
          loading={recentSalesQuery.isPending}
          value={salesTotal !== undefined ? salesTotal.toLocaleString('en-US') : null}
          caption={
            recentSalesQuery.isError && salesTotal === undefined
              ? 'Sales could not be loaded right now.'
              : salesTotal === 0
                ? 'No orders placed yet.'
                : 'Orders placed with your shop.'
          }
        />
        <MetricCard
          label="Ready to ship"
          icon={Truck}
          loading={readyToShipQuery.isPending}
          value={readyToShipTotal !== undefined ? readyToShipTotal.toLocaleString('en-US') : null}
          caption={
            readyToShipQuery.isError && readyToShipTotal === undefined
              ? 'Ready-to-ship sales could not be loaded right now.'
              : readyToShipTotal === 0
                ? 'No paid orders waiting to ship.'
                : 'Paid orders waiting for you to ship.'
          }
          footnote={
            readyToShipTotal !== undefined && readyToShipTotal > 0
              ? 'Open My Sales to mark them as shipped.'
              : undefined
          }
        />
        <MetricCard
          label="Sales revenue"
          icon={Wallet}
          value={null}
          caption="Not available yet."
          footnote="The seller dashboard summary endpoint isn't available, so revenue isn't estimated from partial order lists."
        />
      </section>

      <Card className="gap-4">
        <CardHeader>
          <CardTitle>Sales activity</CardTitle>
          <p className="text-sm text-muted-foreground">
            Monthly sales counts and revenue trends for your shop.
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-start gap-3.5 rounded-2xl border border-dashed border-border bg-secondary/30 p-5 sm:flex-row sm:items-center">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
              <BarChart3 className="size-5" aria-hidden="true" />
            </span>
            <div className="grid gap-1">
              <p className="font-semibold">Sales analytics aren&apos;t available yet</p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                A seller overview summary endpoint isn&apos;t available in the backend yet, so
                monthly charts and revenue totals can&apos;t be shown. The live counts above come
                directly from your listings and sales lists.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card className="gap-4">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle>Recent listings</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Your latest listings and where they are in moderation.
              </p>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/seller/listings">
                View all
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="grid gap-3">
            {recentListingsQuery.isPending ? (
              <RecentRowsSkeleton />
            ) : recentListingsQuery.isError && recentListings === undefined ? (
              <InlineError
                title="Recent listings could not be loaded"
                error={recentListingsQuery.error}
                onRetry={() => void recentListingsQuery.refetch()}
              />
            ) : recentListingsQuery.isError ? (
              <InlineError
                title="Recent listings could not be refreshed"
                error={recentListingsQuery.error}
                onRetry={() => void recentListingsQuery.refetch()}
              />
            ) : recentListings !== undefined && recentListings.data.length === 0 ? (
              <EmptyState
                icon={PackageSearch}
                title="No listings yet"
                description="Create your first listing. New listings are saved as pending review until an admin approves them."
                action={
                  <Button asChild>
                    <Link href="/dashboard/seller/listings/create">
                      <Plus aria-hidden="true" />
                      Add listing
                    </Link>
                  </Button>
                }
                className="bg-card/60"
              />
            ) : recentListings !== undefined ? (
              <div className="grid gap-3">
                {recentListings.data.map((listing) => (
                  <article
                    key={listing.id}
                    className="flex items-center gap-3 rounded-2xl border border-border/80 bg-card p-3.5 shadow-soft"
                  >
                    <ThumbnailImage
                      src={listing.coverImage}
                      alt={listing.title}
                      className="size-14 rounded-xl"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/dashboard/seller/listings/${listing.id}/edit`}
                        className="line-clamp-1 text-sm font-semibold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        {listing.title}
                      </Link>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {listing.category.name} · {formatCurrency(listing.price, listing.currency)}{' '}
                        · Updated {formatDate(listing.updatedAt)}
                      </p>
                      <div className="mt-1.5">
                        <SellerListingStatusBadge status={listing.status} />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="gap-4">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle>Recent sales</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Latest orders buyers placed with your shop.
              </p>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/seller/sales">
                View all
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="grid gap-3">
            {recentSalesQuery.isPending ? (
              <RecentRowsSkeleton />
            ) : recentSalesQuery.isError && recentSales === undefined ? (
              <InlineError
                title="Recent sales could not be loaded"
                error={recentSalesQuery.error}
                onRetry={() => void recentSalesQuery.refetch()}
              />
            ) : recentSalesQuery.isError ? (
              <InlineError
                title="Recent sales could not be refreshed"
                error={recentSalesQuery.error}
                onRetry={() => void recentSalesQuery.refetch()}
              />
            ) : recentSales !== undefined && recentSales.data.length === 0 ? (
              <EmptyState
                icon={ReceiptText}
                title="No sales yet"
                description="When a buyer orders one of your listings, it will show up here with payment and fulfilment status."
                action={
                  <Button asChild variant="outline">
                    <Link href="/dashboard/seller/listings">View my listings</Link>
                  </Button>
                }
                className="bg-card/60"
              />
            ) : recentSales !== undefined ? (
              <div className="grid gap-3">
                {recentSales.data.map((order) => (
                  <article
                    key={order.id}
                    className="rounded-2xl border border-border/80 bg-card p-4 shadow-soft"
                  >
                    <div className="flex items-start gap-3">
                      <ThumbnailImage
                        src={order.listing.image}
                        alt={order.listing.title}
                        className="size-14 rounded-xl"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                          {formatSellerOrderReference(order.id)} · {formatDate(order.createdAt)}
                        </p>
                        <Link
                          href={`/dashboard/seller/sales/${order.id}`}
                          className="mt-0.5 block truncate text-sm font-semibold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                          {order.listing.title}
                        </Link>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          Buyer: {order.buyer.name}
                        </p>
                      </div>
                      <p className="font-display text-base font-semibold whitespace-nowrap">
                        {formatCurrency(order.amount, order.currency)}
                      </p>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                      {order.canShip ? (
                        <span className="text-xs font-medium text-accent">Ready to ship</span>
                      ) : null}
                    </div>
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
