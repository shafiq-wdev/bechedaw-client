'use client';

import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  BarChart3,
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
import { useSellerDashboardOverview } from '../hooks';
import { formatSellerOrderReference } from '../presentation';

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

function MonthlySalesSkeleton() {
  return (
    <div className="grid gap-4" aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="grid gap-2">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="h-2 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}

function formatSalesMonth(month: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  if (match === null) {
    return month;
  }
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1));
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}

/** Seller overview driven by the seller dashboard overview API (SD-01, SD-03). */
export function SellerOverview() {
  const profileQuery = useMyProfile();
  const overviewQuery = useSellerDashboardOverview();

  const profile = profileQuery.data;
  const overview = overviewQuery.data;
  const listings = overview?.listings;
  const monthlySales = overview?.monthlySales;
  const recentOrders = overview?.recentOrders;

  const totalListings =
    listings !== undefined
      ? listings.active + listings.pending + listings.sold + (listings.other ?? 0)
      : undefined;
  const maxMonthlyRevenue = Math.max(
    0,
    ...(monthlySales ?? []).map((entry) => entry.revenue),
  );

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

      <section
        aria-label="Seller summary"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <MetricCard
          label="Total listings"
          icon={PackageSearch}
          loading={overviewQuery.isPending}
          value={totalListings !== undefined ? totalListings.toLocaleString('en-US') : null}
          caption={
            overviewQuery.isError && listings === undefined
              ? 'Listings could not be loaded right now.'
              : listings === undefined
                ? 'Listings across your seller account.'
                : listings.active +
                      listings.pending +
                      listings.sold +
                      (listings.other ?? 0) ===
                    0
                  ? 'No listings created yet.'
                  : `${listings.active.toLocaleString('en-US')} active · ${listings.pending.toLocaleString('en-US')} pending · ${listings.sold.toLocaleString('en-US')} sold${
                      listings.other !== undefined && listings.other > 0
                        ? ` · ${listings.other.toLocaleString('en-US')} other`
                        : ''
                    }`
          }
        />
        <MetricCard
          label="Orders received"
          icon={ReceiptText}
          loading={overviewQuery.isPending}
          value={
            overview !== undefined ? overview.ordersReceived.toLocaleString('en-US') : null
          }
          caption={
            overviewQuery.isError && overview === undefined
              ? 'Orders could not be loaded right now.'
              : overview === undefined
                ? 'Orders placed with your shop.'
                : overview.ordersReceived === 0
                  ? 'No orders placed yet.'
                  : 'Orders placed with your shop.'
          }
        />
        <MetricCard
          label="Sales revenue"
          icon={Wallet}
          loading={overviewQuery.isPending}
          value={
            overview !== undefined ? formatCurrency(overview.salesRevenue, 'BDT') : null
          }
          caption={
            overviewQuery.isError && overview === undefined
              ? 'Revenue could not be loaded right now.'
              : overview === undefined
                ? 'Paid sales across your shop.'
                : overview.salesRevenue === 0
                  ? 'No paid sales yet.'
                  : 'Total paid across your orders.'
          }
          footnote="Excludes unpaid, failed and refunded orders."
        />
        <MetricCard
          label="Pending shipments"
          icon={Truck}
          loading={overviewQuery.isPending}
          value={
            overview !== undefined ? overview.pendingShipments.toLocaleString('en-US') : null
          }
          caption={
            overviewQuery.isError && overview === undefined
              ? 'Pending shipments could not be loaded right now.'
              : overview === undefined
                ? 'Paid orders waiting for you to ship.'
                : overview.pendingShipments === 0
                  ? 'No paid orders waiting to ship.'
                  : 'Paid orders waiting for you to ship.'
          }
          footnote={
            overview !== undefined && overview.pendingShipments > 0
              ? 'Open My Sales to mark them as shipped.'
              : undefined
          }
        />
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <Card className="gap-4">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle>Recent orders</CardTitle>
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
            {overviewQuery.isPending ? (
              <RecentRowsSkeleton />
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
                description="When a buyer orders one of your listings, it will show up here with payment and fulfilment status."
                action={
                  <Button asChild variant="outline">
                    <Link href="/dashboard/seller/listings">View my listings</Link>
                  </Button>
                }
                className="bg-card/60"
              />
            ) : recentOrders !== undefined ? (
              <div className="grid gap-3">
                {recentOrders.map((order) => (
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
                      {order.canDeliver ? (
                        <span className="text-xs font-medium text-accent">Ready to deliver</span>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="gap-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="size-4 text-primary" aria-hidden="true" />
              Monthly sales
            </CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Paid revenue and order volume across recent months.
            </p>
          </CardHeader>
          <CardContent className="grid gap-3">
            {overviewQuery.isPending ? (
              <MonthlySalesSkeleton />
            ) : overviewQuery.isError && monthlySales === undefined ? (
              <InlineError
                title="Monthly sales could not be loaded"
                error={overviewQuery.error}
                onRetry={() => void overviewQuery.refetch()}
              />
            ) : overviewQuery.isError ? (
              <InlineError
                title="Monthly sales could not be refreshed"
                error={overviewQuery.error}
                onRetry={() => void overviewQuery.refetch()}
              />
            ) : monthlySales !== undefined && monthlySales.length === 0 ? (
              <EmptyState
                icon={BarChart3}
                title="No sales activity yet"
                description="Monthly revenue and order counts will appear here after your first sale."
                className="bg-card/60"
              />
            ) : monthlySales !== undefined ? (
              <div className="grid gap-4">
                {monthlySales.map((entry) => {
                  const width =
                    maxMonthlyRevenue > 0
                      ? Math.max(
                          (entry.revenue / maxMonthlyRevenue) * 100,
                          entry.revenue > 0 ? 4 : 0,
                        )
                      : 0;
                  return (
                    <div key={entry.month} className="grid gap-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <span className="font-medium">{formatSalesMonth(entry.month)}</span>
                        <span className="text-muted-foreground">
                          {entry.orders.toLocaleString('en-US')}{' '}
                          {entry.orders === 1 ? 'order' : 'orders'} ·{' '}
                          {formatCurrency(entry.revenue, 'BDT')}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
