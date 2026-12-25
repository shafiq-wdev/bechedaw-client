'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { ArrowUpRight, PackageSearch, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { InlineError } from '@/components/shared/inline-error';
import { PaginationControls } from '@/components/shared/pagination-controls';
import { ThumbnailImage } from '@/components/shared/thumbnail-image';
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
import { formatCurrency, formatDate } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import type { ListingStatus, SellerListingDto, SellerListingSort } from '@/types/listing';
import { useSellerListings } from '../hooks';
import {
  isPublicSellerListingStatus,
  SELLER_LISTING_SORT_OPTIONS,
  SELLER_LISTING_STATUS_OPTIONS,
} from '../presentation';
import { DeleteListingDialog } from './delete-listing-dialog';
import { SellerListingStatusBadge } from './listing-status-badge';

const LISTINGS_PAGE_SIZE = 10;
const ALL_VALUE = 'all';

function ListingsTableSkeleton() {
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

/** Seller listing management with search, status filter, sort and paging (SL-01, SL-03). */
export function SellerListingsView() {
  const [statusFilter, setStatusFilter] = useState<ListingStatus | typeof ALL_VALUE>(ALL_VALUE);
  const [sort, setSort] = useState<SellerListingSort>('newest');
  const [searchInput, setSearchInput] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState<SellerListingDto | null>(null);

  const listingsQuery = useSellerListings({
    ...(statusFilter !== ALL_VALUE ? { status: statusFilter } : {}),
    ...(q.length > 0 ? { q } : {}),
    sort,
    page,
    limit: LISTINGS_PAGE_SIZE,
  });

  const data = listingsQuery.data;
  const totalPages = data?.meta.totalPages ?? 0;
  const pageOutOfRange =
    data !== undefined &&
    data.data.length === 0 &&
    page > 1 &&
    (totalPages === 0 || page > totalPages);
  const recoveryPage = totalPages > 0 ? totalPages : 1;
  const hasActiveFilters = statusFilter !== ALL_VALUE || sort !== 'newest' || q.length > 0;

  const clearFilters = () => {
    setStatusFilter(ALL_VALUE);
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
    setStatusFilter(value === ALL_VALUE ? ALL_VALUE : (value as ListingStatus));
    setPage(1);
  };

  const handleSortChange = (value: string) => {
    const next = SELLER_LISTING_SORT_OPTIONS.find((option) => option.value === value);
    setSort(next?.value ?? 'newest');
    setPage(1);
  };

  return (
    <div className="grid gap-6">
      <DashboardPageHeader
        eyebrow="Listings"
        title="My Listings"
        description="Manage what you are selling, track moderation status and update details buyers see."
        actions={
          <Button asChild className="w-full sm:w-auto">
            <Link href="/dashboard/seller/listings/create">
              <Plus aria-hidden="true" />
              Add listing
            </Link>
          </Button>
        }
      />

      <Card className="gap-4 p-4 shadow-soft sm:p-5">
        <form
          onSubmit={handleSearchSubmit}
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr_auto] xl:items-end"
        >
          <div className="grid gap-2">
            <Label htmlFor="seller-listings-search">Search listings</Label>
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="seller-listings-search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  maxLength={100}
                  placeholder="Search title or description"
                  className="pl-10"
                />
              </div>
              <Button type="submit" variant="outline" className="shrink-0">
                Search
              </Button>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="seller-listings-status-filter">Status</Label>
            <Select value={statusFilter} onValueChange={handleStatusChange}>
              <SelectTrigger id="seller-listings-status-filter">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>All statuses</SelectItem>
                {SELLER_LISTING_STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="seller-listings-sort">Sort</Label>
            <Select value={sort} onValueChange={handleSortChange}>
              <SelectTrigger id="seller-listings-sort">
                <SelectValue placeholder="Newest first" />
              </SelectTrigger>
              <SelectContent>
                {SELLER_LISTING_SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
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

      {listingsQuery.isPending ? (
        <ListingsTableSkeleton />
      ) : listingsQuery.isError && data === undefined ? (
        <ErrorState
          title="Listings could not be loaded"
          description="We could not load your listings right now. Please try again in a moment."
          error={listingsQuery.error}
          onRetry={() => void listingsQuery.refetch()}
          retryLabel="Reload listings"
        />
      ) : data !== undefined ? (
        <div className="grid gap-4">
          {listingsQuery.isError ? (
            <InlineError
              title="Listings could not be refreshed"
              error={listingsQuery.error}
              onRetry={() => void listingsQuery.refetch()}
            />
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <p>
              {data.meta.total === 0
                ? 'No listings found'
                : `Showing ${data.data.length} of ${data.meta.total} ${
                    data.meta.total === 1 ? 'listing' : 'listings'
                  }`}
            </p>
            {listingsQuery.isFetching ? <span>Updating…</span> : null}
          </div>

          {data.data.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title={
                pageOutOfRange
                  ? 'This page has no listings'
                  : hasActiveFilters
                    ? 'No listings match these filters'
                    : 'No listings yet'
              }
              description={
                pageOutOfRange
                  ? 'The page you opened is past the end of your listings.'
                  : hasActiveFilters
                    ? 'Try a different search, status or sort, or clear the filters to see all of your listings.'
                    : 'Create your first listing. It will be saved as pending review until an admin approves it.'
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
                    <Link href="/dashboard/seller/listings/create">
                      <Plus aria-hidden="true" />
                      Add listing
                    </Link>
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
                  listingsQuery.isFetching && 'opacity-65',
                )}
                aria-busy={listingsQuery.isFetching}
              >
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Listing</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Views</TableHead>
                      <TableHead>Updated</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.data.map((listing) => (
                      <TableRow key={listing.id}>
                        <TableCell className="min-w-56">
                          <div className="flex items-center gap-3">
                            <ThumbnailImage
                              src={listing.coverImage}
                              alt={listing.title}
                              className="size-12 rounded-xl"
                            />
                            <div className="min-w-0">
                              <Link
                                href={`/dashboard/seller/listings/${listing.id}/edit`}
                                className="line-clamp-2 max-w-64 text-sm font-semibold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                              >
                                {listing.title}
                              </Link>
                              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                {listing.category.name} · {listing.location}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <SellerListingStatusBadge status={listing.status} />
                          {listing.status === 'rejected' && listing.rejectionReason ? (
                            <p className="mt-1 line-clamp-2 max-w-48 text-xs leading-relaxed text-muted-foreground">
                              {listing.rejectionReason}
                            </p>
                          ) : null}
                        </TableCell>
                        <TableCell className="font-semibold whitespace-nowrap">
                          {formatCurrency(listing.price, listing.currency)}
                        </TableCell>
                        <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                          {listing.views.toLocaleString('en-US')}
                        </TableCell>
                        <TableCell className="text-xs whitespace-nowrap text-muted-foreground">
                          {formatDate(listing.updatedAt)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1.5">
                            <Button asChild variant="outline" size="sm">
                              <Link href={`/dashboard/seller/listings/${listing.id}/edit`}>
                                <Pencil aria-hidden="true" />
                                Edit
                              </Link>
                            </Button>
                            {isPublicSellerListingStatus(listing.status) ? (
                              <Button asChild variant="ghost" size="sm">
                                <Link href={`/listings/${listing.id}`}>
                                  View
                                  <ArrowUpRight aria-hidden="true" />
                                </Link>
                              </Button>
                            ) : null}
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              className="text-destructive hover:bg-destructive/8 hover:text-destructive"
                              aria-label={`Delete ${listing.title}`}
                              onClick={() => setPendingDelete(listing)}
                            >
                              <Trash2 aria-hidden="true" />
                            </Button>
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
                  listingsQuery.isFetching && 'opacity-65',
                )}
                aria-busy={listingsQuery.isFetching}
              >
                {data.data.map((listing) => (
                  <article
                    key={listing.id}
                    className="rounded-2xl border border-border/90 bg-card p-4 shadow-soft"
                  >
                    <div className="flex items-start gap-3">
                      <ThumbnailImage
                        src={listing.coverImage}
                        alt={listing.title}
                        className="size-16 rounded-xl"
                      />
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/dashboard/seller/listings/${listing.id}/edit`}
                          className="font-display text-lg leading-snug font-semibold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                          {listing.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {listing.category.name} · {listing.location}
                        </p>
                        <p className="mt-1 font-display text-lg font-semibold">
                          {formatCurrency(listing.price, listing.currency)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <SellerListingStatusBadge status={listing.status} />
                      <span className="text-xs text-muted-foreground">
                        {listing.views.toLocaleString('en-US')} views · Updated{' '}
                        {formatDate(listing.updatedAt)}
                      </span>
                    </div>

                    {listing.status === 'rejected' && listing.rejectionReason ? (
                      <p className="mt-2 rounded-xl border border-border/80 bg-secondary/40 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                        {listing.rejectionReason}
                      </p>
                    ) : null}

                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/dashboard/seller/listings/${listing.id}/edit`}>
                          <Pencil aria-hidden="true" />
                          Edit
                        </Link>
                      </Button>
                      {isPublicSellerListingStatus(listing.status) ? (
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/listings/${listing.id}`}>
                            View
                            <ArrowUpRight aria-hidden="true" />
                          </Link>
                        </Button>
                      ) : null}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="ml-auto text-destructive hover:bg-destructive/8 hover:text-destructive"
                        onClick={() => setPendingDelete(listing)}
                      >
                        <Trash2 aria-hidden="true" />
                        Delete
                      </Button>
                    </div>
                  </article>
                ))}
              </div>

              <PaginationControls
                page={data.meta.page}
                totalPages={data.meta.totalPages}
                onPageChange={setPage}
                disabled={listingsQuery.isFetching}
                ariaLabel="Listings pagination"
                className="pt-1"
              />
            </>
          )}
        </div>
      ) : null}

      <DeleteListingDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingDelete(null);
          }
        }}
        listingId={pendingDelete?.id ?? ''}
        listingTitle={pendingDelete?.title ?? ''}
      />
    </div>
  );
}
