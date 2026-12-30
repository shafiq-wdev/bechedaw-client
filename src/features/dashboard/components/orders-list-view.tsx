'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, MessageSquareText, PackageCheck, PackageSearch, ShoppingBag } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { InlineError } from '@/components/shared/inline-error';
import { PaginationControls } from '@/components/shared/pagination-controls';
import { ThumbnailImage } from '@/components/shared/thumbnail-image';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useBuyerOrders } from '@/features/orders/hooks';
import { DeliverOrderDialog } from '@/features/orders/components/deliver-order-dialog';
import { DownloadReceiptButton } from '@/features/orders/components/download-receipt-button';
import {
  ORDER_PAYMENT_STATUS_OPTIONS,
  ORDER_STATUS_OPTIONS,
  OrderStatusBadge,
  PaymentStatusBadge,
} from '@/features/orders/components/order-badges';
import { ReviewOrderDialog } from '@/features/orders/components/review-order-dialog';
import { formatOrderReference } from '@/features/orders/presentation';
import { formatCurrency, formatDate } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import type { OrderPaymentStatus, OrderStatus, OrderSummaryDto } from '@/types/order';
import { DashboardPageHeader } from './dashboard-page-header';

const ORDERS_PAGE_SIZE = 10;
const ALL_VALUE = 'all';

function OrdersTableSkeleton() {
  return (
    <div className="grid gap-3" aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => (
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

interface OrdersListViewProps {
  /** Base route used for order detail links. Defaults to the buyer dashboard. */
  readonly ordersBasePath?: string;
  /** Page title shown in the header. */
  readonly ordersLabel?: string;
  readonly ordersEyebrow?: string;
  readonly ordersDescription?: string;
}

/** Buyer order list with live status/payment filters, sorting and pagination (ORD-03). */
export function OrdersListView({
  ordersBasePath = '/dashboard/user/orders',
  ordersLabel = 'My Orders',
  ordersEyebrow = 'Orders',
  ordersDescription = 'Every order you have placed, with payment and delivery status at a glance.',
}: OrdersListViewProps = {}) {
  const normalizedBasePath = ordersBasePath.replace(/\/+$/, '') || '/dashboard/user/orders';
  const getOrderHref = (orderId: string) => `${normalizedBasePath}/${orderId}`;
  const [statusFilter, setStatusFilter] = useState<OrderStatus | typeof ALL_VALUE>('pending');
  const [paymentFilter, setPaymentFilter] = useState<OrderPaymentStatus | typeof ALL_VALUE>(
    ALL_VALUE,
  );
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);
  const [deliverOrder, setDeliverOrder] = useState<OrderSummaryDto | null>(null);
  const [reviewOrder, setReviewOrder] = useState<OrderSummaryDto | null>(null);

  const ordersQuery = useBuyerOrders({
    ...(statusFilter !== ALL_VALUE ? { status: statusFilter } : {}),
    ...(paymentFilter !== ALL_VALUE ? { paymentStatus: paymentFilter } : {}),
    sort,
    page,
    limit: ORDERS_PAGE_SIZE,
  });

  const data = ordersQuery.data;
  const totalPages = data?.meta.totalPages ?? 0;
  const pageOutOfRange =
    data !== undefined &&
    data.data.length === 0 &&
    page > 1 &&
    (totalPages === 0 || page > totalPages);
  const recoveryPage = totalPages > 0 ? totalPages : 1;

  const hasActiveFilters = statusFilter !== ALL_VALUE || paymentFilter !== ALL_VALUE;

  const clearFilters = () => {
    setStatusFilter(ALL_VALUE);
    setPaymentFilter(ALL_VALUE);
    setPage(1);
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value === ALL_VALUE ? ALL_VALUE : (value as OrderStatus));
    setPage(1);
  };

  const handlePaymentChange = (value: string) => {
    setPaymentFilter(value === ALL_VALUE ? ALL_VALUE : (value as OrderPaymentStatus));
    setPage(1);
  };

  const handleSortChange = (value: string) => {
    setSort(value === 'oldest' ? 'oldest' : 'newest');
    setPage(1);
  };

  return (
    <div className="grid gap-6">
      <DashboardPageHeader
        eyebrow={ordersEyebrow}
        title={ordersLabel}
        description={ordersDescription}
        actions={
          <Button asChild className="w-full sm:w-auto">
            <Link href="/listings">
              <ShoppingBag aria-hidden="true" />
              Browse listings
            </Link>
          </Button>
        }
      />

      <Card className="gap-4 p-4 shadow-soft sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_auto] xl:items-end">
          <div className="grid gap-2">
            <Label htmlFor="orders-status-filter">Order status</Label>
            <Select value={statusFilter} onValueChange={handleStatusChange}>
              <SelectTrigger id="orders-status-filter">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>All statuses</SelectItem>
                {ORDER_STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="orders-payment-filter">Payment status</Label>
            <Select value={paymentFilter} onValueChange={handlePaymentChange}>
              <SelectTrigger id="orders-payment-filter">
                <SelectValue placeholder="All payment statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>All payment statuses</SelectItem>
                {ORDER_PAYMENT_STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="orders-sort">Sort</Label>
            <Select value={sort} onValueChange={handleSortChange}>
              <SelectTrigger id="orders-sort">
                <SelectValue placeholder="Newest first" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest first</SelectItem>
                <SelectItem value="oldest">Oldest first</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {hasActiveFilters ? (
            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
              className="w-full sm:w-auto"
            >
              Clear filters
            </Button>
          ) : null}
        </div>
      </Card>

      {ordersQuery.isPending ? (
        <OrdersTableSkeleton />
      ) : ordersQuery.isError && data === undefined ? (
        <ErrorState
          title="Orders could not be loaded"
          description="We could not load your orders right now. Please try again in a moment."
          error={ordersQuery.error}
          onRetry={() => void ordersQuery.refetch()}
          retryLabel="Reload orders"
        />
      ) : data !== undefined ? (
        <div className="grid gap-4">
          {ordersQuery.isError ? (
            <InlineError
              title="Orders could not be refreshed"
              error={ordersQuery.error}
              onRetry={() => void ordersQuery.refetch()}
            />
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <p>
              {data.meta.total === 0
                ? 'No orders found'
                : `Showing ${data.data.length} of ${data.meta.total} ${
                    data.meta.total === 1 ? 'order' : 'orders'
                  }`}
            </p>
            {ordersQuery.isFetching ? <span>Updating…</span> : null}
          </div>

          {data.data.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title={
                pageOutOfRange
                  ? 'This page has no orders'
                  : hasActiveFilters
                    ? 'No orders match these filters'
                    : 'No orders yet'
              }
              description={
                pageOutOfRange
                  ? 'The page you opened is past the end of your order history.'
                  : hasActiveFilters
                    ? 'Try another status or clear the filters to see all of your orders.'
                    : 'When you place your first order, it will appear here with its payment and delivery status.'
              }
              action={
                pageOutOfRange ? (
                  <Button type="button" onClick={() => setPage(recoveryPage)}>
                    {totalPages > 0 ? 'Go to last page' : 'Go to first page'}
                  </Button>
                ) : hasActiveFilters ? (
                  <Button type="button" variant="outline" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : (
                  <Button asChild>
                    <Link href="/listings">Browse listings</Link>
                  </Button>
                )
              }
              className="bg-card/70"
            />
          ) : (
            <>
              <div
                className={cn(
                  'hidden overflow-hidden rounded-2xl border border-border/90 bg-card shadow-soft transition-opacity md:block',
                  ordersQuery.isFetching && 'opacity-65',
                )}
                aria-busy={ordersQuery.isFetching}
              >
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order</TableHead>
                      <TableHead>Item</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Placed</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.data.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono text-xs whitespace-nowrap">
                          <span title={order.id}>{formatOrderReference(order.id)}</span>
                        </TableCell>
                        <TableCell className="min-w-48">
                          <div className="flex items-center gap-3">
                            <ThumbnailImage
                              src={order.listing.image}
                              alt={order.listing.title}
                              className="size-12 rounded-xl"
                            />
                            <div className="min-w-0">
                              <Link
                                href={getOrderHref(order.id)}
                                className="line-clamp-2 max-w-64 text-sm font-semibold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                              >
                                {order.listing.title}
                              </Link>
                              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                {order.seller.businessName?.trim() || 'Marketplace seller'}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold whitespace-nowrap">
                          {formatCurrency(order.amount, order.currency)}
                        </TableCell>
                        <TableCell>
                          <PaymentStatusBadge status={order.paymentStatus} />
                        </TableCell>
                        <TableCell>
                          <OrderStatusBadge status={order.status} />
                        </TableCell>
                        <TableCell className="text-xs whitespace-nowrap text-muted-foreground">
                          {formatDate(order.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            <Button asChild variant="outline" size="sm">
                              <Link href={getOrderHref(order.id)}>
                                Details
                                <ArrowUpRight aria-hidden="true" />
                              </Link>
                            </Button>
                            {order.paymentStatus === 'paid' ? (
                              <DownloadReceiptButton
                                orderId={order.id}
                                variant="ghost"
                                size="sm"
                                label="Download receipt"
                              />
                            ) : null}
                            {order.canDeliver ? (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setDeliverOrder(order)}
                              >
                                <PackageCheck aria-hidden="true" />
                                Mark as delivered
                              </Button>
                            ) : null}
                            {order.canReview ? (
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => setReviewOrder(order)}
                              >
                                <MessageSquareText aria-hidden="true" />
                                Leave a review
                              </Button>
                            ) : null}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div
                className={cn(
                  'grid gap-3 transition-opacity md:hidden',
                  ordersQuery.isFetching && 'opacity-65',
                )}
                aria-busy={ordersQuery.isFetching}
              >
                {data.data.map((order) => (
                  <article
                    key={order.id}
                    className="rounded-2xl border border-border/90 bg-card p-4 shadow-soft"
                  >
                    <div className="flex items-start gap-3">
                      <ThumbnailImage
                        src={order.listing.image}
                        alt={order.listing.title}
                        className="size-14 rounded-xl"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[0.7rem] text-muted-foreground">
                          {formatOrderReference(order.id)} · {formatDate(order.createdAt)}
                        </p>
                        <Link
                          href={getOrderHref(order.id)}
                          className="mt-0.5 block font-display text-lg leading-snug font-semibold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                          {order.listing.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {order.seller.businessName?.trim() || 'Marketplace seller'}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                      <span className="ml-auto font-display text-lg font-semibold">
                        {formatCurrency(order.amount, order.currency)}
                      </span>
                    </div>
                    <div className="mt-3 grid gap-2">
                      <Button asChild variant="outline" size="sm" className="w-full">
                        <Link href={getOrderHref(order.id)}>
                          View details
                          <ArrowUpRight aria-hidden="true" />
                        </Link>
                      </Button>
                      {order.paymentStatus === 'paid' ? (
                        <DownloadReceiptButton
                          orderId={order.id}
                          variant="outline"
                          size="sm"
                          className="w-full"
                          label="Download receipt"
                        />
                      ) : null}
                      {order.canDeliver ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="w-full"
                          onClick={() => setDeliverOrder(order)}
                        >
                          <PackageCheck aria-hidden="true" />
                          Mark as delivered
                        </Button>
                      ) : null}
                      {order.canReview ? (
                        <Button
                          type="button"
                          size="sm"
                          className="w-full"
                          onClick={() => setReviewOrder(order)}
                        >
                          <MessageSquareText aria-hidden="true" />
                          Leave a review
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
                disabled={ordersQuery.isFetching}
                ariaLabel="Orders pagination"
                className="pt-1"
              />
            </>
          )}
        </div>
      ) : null}

      {deliverOrder !== null ? (
        <DeliverOrderDialog
          open
          onOpenChange={(open) => {
            if (!open) {
              setDeliverOrder(null);
            }
          }}
          orderId={deliverOrder.id}
          listingTitle={deliverOrder.listing.title}
        />
      ) : null}

      {reviewOrder !== null ? (
        <ReviewOrderDialog
          open
          onOpenChange={(open) => {
            if (!open) {
              setReviewOrder(null);
            }
          }}
          orderId={reviewOrder.id}
          listingTitle={reviewOrder.listing.title}
          sellerName={reviewOrder.seller.businessName?.trim() || 'Marketplace seller'}
        />
      ) : null}
    </div>
  );
}
