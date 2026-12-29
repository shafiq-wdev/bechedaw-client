'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { ArrowUpRight, ReceiptText, Search, X } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { InlineError } from '@/components/shared/inline-error';
import { PaginationControls } from '@/components/shared/pagination-controls';
import { ThumbnailImage } from '@/components/shared/thumbnail-image';
import { UserAvatar } from '@/components/shared/user-avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
import { DashboardPageHeader } from '@/features/dashboard/components/dashboard-page-header';
import {
  ORDER_PAYMENT_STATUS_OPTIONS,
  ORDER_STATUS_OPTIONS,
  OrderStatusBadge,
  PaymentStatusBadge,
} from '@/features/orders/components/order-badges';
import { formatCurrency, formatDate } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import type { OrderPaymentStatus, OrderStatus } from '@/types/order';
import { useSellerOrders } from '../hooks';
import { formatSellerOrderReference } from '../presentation';

const SALES_PAGE_SIZE = 10;
const ALL_VALUE = 'all';

function SalesTableSkeleton() {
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

/** Seller sales list with live filters, search, sorting and pagination (ORD-09). */
export function SellerSalesView() {
  const [statusFilter, setStatusFilter] = useState<OrderStatus | typeof ALL_VALUE>(ALL_VALUE);
  const [paymentFilter, setPaymentFilter] = useState<OrderPaymentStatus | typeof ALL_VALUE>(
    ALL_VALUE,
  );
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest');
  const [searchInput, setSearchInput] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);

  const salesQuery = useSellerOrders({
    ...(statusFilter !== ALL_VALUE ? { status: statusFilter } : {}),
    ...(paymentFilter !== ALL_VALUE ? { paymentStatus: paymentFilter } : {}),
    ...(q.length > 0 ? { q } : {}),
    sort,
    page,
    limit: SALES_PAGE_SIZE,
  });

  const data = salesQuery.data;
  const totalPages = data?.meta.totalPages ?? 0;
  const pageOutOfRange =
    data !== undefined &&
    data.data.length === 0 &&
    page > 1 &&
    (totalPages === 0 || page > totalPages);
  const recoveryPage = totalPages > 0 ? totalPages : 1;
  const hasActiveFilters =
    statusFilter !== ALL_VALUE || paymentFilter !== ALL_VALUE || sort !== 'newest' || q.length > 0;

  const clearFilters = () => {
    setStatusFilter(ALL_VALUE);
    setPaymentFilter(ALL_VALUE);
    setSort('newest');
    setSearchInput('');
    setQ('');
    setPage(1);
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setQ(searchInput.trim());
    setPage(1);
  };

  const clearSearch = () => {
    setSearchInput('');
    setQ('');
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
        eyebrow="Sales"
        title="My Sales"
        description="Track every order placed with your shop, confirm payment status and ship paid orders."
      />

      <Card className="gap-4 p-4 shadow-soft sm:p-5">
        <form
          onSubmit={handleSearchSubmit}
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr_1fr_auto] xl:items-end"
        >
          <div className="grid gap-2">
            <Label htmlFor="seller-sales-search">Search sales</Label>
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="seller-sales-search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  maxLength={100}
                  placeholder="Order ID, buyer or item"
                  className="pl-10"
                />
              </div>
              <Button type="submit" variant="outline" className="shrink-0">
                Search
              </Button>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="seller-sales-status-filter">Order status</Label>
            <Select value={statusFilter} onValueChange={handleStatusChange}>
              <SelectTrigger id="seller-sales-status-filter">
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
            <Label htmlFor="seller-sales-payment-filter">Payment status</Label>
            <Select value={paymentFilter} onValueChange={handlePaymentChange}>
              <SelectTrigger id="seller-sales-payment-filter">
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
            <Label htmlFor="seller-sales-sort">Sort</Label>
            <Select value={sort} onValueChange={handleSortChange}>
              <SelectTrigger id="seller-sales-sort">
                <SelectValue placeholder="Newest first" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest first</SelectItem>
                <SelectItem value="oldest">Oldest first</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {hasActiveFilters || searchInput.length > 0 ? (
            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
              className="w-full sm:w-auto"
            >
              <X aria-hidden="true" />
              Clear filters
            </Button>
          ) : null}
        </form>

        {q.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>
              Results for <span className="font-semibold text-foreground">“{q}”</span>
            </span>
            <Button type="button" variant="ghost" size="sm" onClick={clearSearch}>
              Clear search
            </Button>
          </div>
        ) : null}
      </Card>

      {salesQuery.isPending ? (
        <SalesTableSkeleton />
      ) : salesQuery.isError && data === undefined ? (
        <ErrorState
          title="Sales could not be loaded"
          description="We could not load your sales right now. Please try again in a moment."
          error={salesQuery.error}
          onRetry={() => void salesQuery.refetch()}
          retryLabel="Reload sales"
        />
      ) : data !== undefined ? (
        <div className="grid gap-4">
          {salesQuery.isError ? (
            <InlineError
              title="Sales could not be refreshed"
              error={salesQuery.error}
              onRetry={() => void salesQuery.refetch()}
            />
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <p>
              {data.meta.total === 0
                ? 'No sales found'
                : `Showing ${data.data.length} of ${data.meta.total} ${
                    data.meta.total === 1 ? 'sale' : 'sales'
                  }`}
            </p>
            {salesQuery.isFetching ? <span>Updating…</span> : null}
          </div>

          {data.data.length === 0 ? (
            <EmptyState
              icon={ReceiptText}
              title={
                pageOutOfRange
                  ? 'This page has no sales'
                  : hasActiveFilters
                    ? 'No sales match these filters'
                    : 'No sales yet'
              }
              description={
                pageOutOfRange
                  ? 'The page you opened is past the end of your sales history.'
                  : hasActiveFilters
                    ? 'Try another search, status or payment filter, or clear the filters to see all of your sales.'
                    : 'When a buyer orders one of your listings, it will appear here with payment and fulfilment details.'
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
                    <Link href="/dashboard/seller/listings">View my listings</Link>
                  </Button>
                )
              }
              className="bg-card/70"
            />
          ) : (
            <>
              <div
                className={cn(
                  'hidden overflow-hidden rounded-2xl border border-border/90 bg-card shadow-soft transition-opacity lg:block',
                  salesQuery.isFetching && 'opacity-65',
                )}
                aria-busy={salesQuery.isFetching}
              >
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Sale</TableHead>
                      <TableHead>Item</TableHead>
                      <TableHead>Buyer</TableHead>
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
                          <span title={order.id}>{formatSellerOrderReference(order.id)}</span>
                        </TableCell>
                        <TableCell className="min-w-48">
                          <div className="flex items-center gap-3">
                            <ThumbnailImage
                              src={order.listing.image}
                              alt={order.listing.title}
                              className="size-12 rounded-xl"
                            />
                            <Link
                              href={`/dashboard/seller/sales/${order.id}`}
                              className="line-clamp-2 max-w-56 text-sm font-semibold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                              {order.listing.title}
                            </Link>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <UserAvatar
                              name={order.buyer.name}
                              image={order.buyer.profileImage}
                              size="xs"
                            />
                            <span className="max-w-36 truncate text-sm">{order.buyer.name}</span>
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
                          <Button asChild variant="outline" size="sm">
                            <Link href={`/dashboard/seller/sales/${order.id}`}>
                              Details
                              <ArrowUpRight aria-hidden="true" />
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div
                className={cn(
                  'grid gap-3 transition-opacity lg:hidden',
                  salesQuery.isFetching && 'opacity-65',
                )}
                aria-busy={salesQuery.isFetching}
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
                          {formatSellerOrderReference(order.id)} · {formatDate(order.createdAt)}
                        </p>
                        <Link
                          href={`/dashboard/seller/sales/${order.id}`}
                          className="mt-0.5 block font-display text-lg leading-snug font-semibold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                          {order.listing.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Buyer: {order.buyer.name}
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
                    {order.canShip ? (
                      <p className="mt-2 text-xs font-medium text-accent">Paid and ready to ship</p>
                    ) : null}
                    {order.canDeliver ? (
                      <p className="mt-2 text-xs font-medium text-accent">
                        Shipped and ready to mark delivered
                      </p>
                    ) : null}
                    <Button asChild variant="outline" size="sm" className="mt-3 w-full">
                      <Link href={`/dashboard/seller/sales/${order.id}`}>
                        View sale
                        <ArrowUpRight aria-hidden="true" />
                      </Link>
                    </Button>
                  </article>
                ))}
              </div>

              <PaginationControls
                page={data.meta.page}
                totalPages={data.meta.totalPages}
                onPageChange={setPage}
                disabled={salesQuery.isFetching}
                ariaLabel="Sales pagination"
                className="pt-1"
              />
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
