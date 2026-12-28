'use client';

import { useState, type FormEvent } from 'react';
import {
  CircleCheck,
  CircleX,
  LoaderCircle,
  PackageSearch,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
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
import { getApiErrorMessage } from '@/lib/api/form-errors';
import { cn } from '@/lib/utils/cn';
import { formatCurrency, formatDate } from '@/lib/utils/format';
import type { AdminListingDto, AdminListingSort } from '@/types/admin';
import type { ListingStatus } from '@/types/listing';
import {
  useAdminCategories,
  useAdminListings,
  useApproveAdminListing,
  useDeleteAdminListing,
  useFeatureAdminListing,
  useRejectAdminListing,
} from '../hooks';
import {
  ADMIN_LISTING_SORT_OPTIONS,
  ADMIN_LISTING_STATUS_OPTIONS,
  isPublicAdminListingStatus,
} from '../presentation';
import { ActionDialog } from './action-dialog';
import {
  AdminFeaturedBadge,
  AdminListingStatusBadge,
  AdminRemovedBadge,
} from './admin-badges';
import { ListingDetailDialog } from './listing-detail-dialog';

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

/** Admin listings moderation queue with filters, review and moderation actions. */
export function AdminListingsView() {
  const [statusFilter, setStatusFilter] = useState<ListingStatus | typeof ALL_VALUE>(ALL_VALUE);
  const [categoryFilter, setCategoryFilter] = useState<string>(ALL_VALUE);
  const [sort, setSort] = useState<AdminListingSort>('newest');
  const [searchInput, setSearchInput] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [pendingReject, setPendingReject] = useState<AdminListingDto | null>(null);
  const [pendingDelete, setPendingDelete] = useState<AdminListingDto | null>(null);

  const listingsQuery = useAdminListings({
    ...(statusFilter !== ALL_VALUE ? { status: statusFilter } : {}),
    ...(categoryFilter !== ALL_VALUE ? { categoryId: categoryFilter } : {}),
    ...(q.length > 0 ? { q } : {}),
    sort,
    page,
    limit: LISTINGS_PAGE_SIZE,
  });
  const categoriesQuery = useAdminCategories();
  const approveMutation = useApproveAdminListing();
  const rejectMutation = useRejectAdminListing();
  const featureMutation = useFeatureAdminListing();
  const deleteMutation = useDeleteAdminListing();

  const data = listingsQuery.data;
  const categories = categoriesQuery.data ?? [];
  const totalPages = data?.meta.totalPages ?? 0;
  const pageOutOfRange =
    data !== undefined &&
    data.data.length === 0 &&
    page > 1 &&
    (totalPages === 0 || page > totalPages);
  const recoveryPage = totalPages > 0 ? totalPages : 1;
  const hasActiveFilters =
    statusFilter !== ALL_VALUE || categoryFilter !== ALL_VALUE || sort !== 'newest' || q.length > 0;

  const clearFilters = () => {
    setStatusFilter(ALL_VALUE);
    setCategoryFilter(ALL_VALUE);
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

  const handleCategoryChange = (value: string) => {
    setCategoryFilter(value);
    setPage(1);
  };

  const handleSortChange = (value: string) => {
    const next = ADMIN_LISTING_SORT_OPTIONS.find((option) => option.value === value);
    setSort(next?.value ?? 'newest');
    setPage(1);
  };

  const handleApprove = async (listing: AdminListingDto) => {
    try {
      await approveMutation.mutateAsync(listing.id);
      toast.success('Listing approved', {
        description: `${listing.title} is now live for buyers.`,
      });
    } catch (error) {
      toast.error('Listing could not be approved', {
        description: getApiErrorMessage(
          error,
          'We could not approve this listing right now. Please try again.',
        ),
      });
    }
  };

  const handleToggleFeature = async (listing: AdminListingDto) => {
    const nextFeatured = !listing.isFeatured;
    try {
      await featureMutation.mutateAsync({
        listingId: listing.id,
        input: { isFeatured: nextFeatured },
      });
      toast.success(nextFeatured ? 'Listing featured' : 'Listing unfeatured', {
        description: nextFeatured
          ? `${listing.title} will be highlighted in featured sections.`
          : `${listing.title} is no longer featured.`,
      });
    } catch (error) {
      toast.error('Featured status could not be updated', {
        description: getApiErrorMessage(
          error,
          'We could not update this listing right now. Please try again.',
        ),
      });
    }
  };

  const handleConfirmReject = async (reason: string) => {
    if (pendingReject === null) {
      return;
    }
    await rejectMutation.mutateAsync({
      listingId: pendingReject.id,
      input: reason.length > 0 ? { reason } : {},
    });
    toast.success('Listing rejected', {
      description: `${pendingReject.title} has been rejected and hidden from buyers.`,
    });
  };

  const handleConfirmDelete = async (reason: string) => {
    if (pendingDelete === null) {
      return;
    }
    await deleteMutation.mutateAsync({
      listingId: pendingDelete.id,
      input: reason.length > 0 ? { reason } : {},
    });
    toast.success('Listing removed', {
      description: `${pendingDelete.title} has been removed from the marketplace.`,
    });
  };

  const getCategoryName = (categoryId: string): string =>
    categories.find((category) => category.id === categoryId)?.name ?? 'Category';

  return (
    <div className="grid gap-6">
      <DashboardPageHeader
        eyebrow="Administration"
        title="Manage Listings"
        description="Review pending submissions, feature standout items and remove listings that break marketplace rules."
      />

      <Card className="gap-4 p-4 shadow-soft sm:p-5">
        <form
          onSubmit={handleSearchSubmit}
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr_1fr_auto] xl:items-end"
        >
          <div className="grid gap-2">
            <Label htmlFor="admin-listings-search">Search listings</Label>
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="admin-listings-search"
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
            <Label htmlFor="admin-listings-status-filter">Status</Label>
            <Select value={statusFilter} onValueChange={handleStatusChange}>
              <SelectTrigger id="admin-listings-status-filter">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>All statuses</SelectItem>
                {ADMIN_LISTING_STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="admin-listings-category-filter">Category</Label>
            <Select value={categoryFilter} onValueChange={handleCategoryChange}>
              <SelectTrigger id="admin-listings-category-filter">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>All categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                    {category.isActive ? '' : ' (inactive)'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="admin-listings-sort">Sort</Label>
            <Select value={sort} onValueChange={handleSortChange}>
              <SelectTrigger id="admin-listings-sort">
                <SelectValue placeholder="Newest first" />
              </SelectTrigger>
              <SelectContent>
                {ADMIN_LISTING_SORT_OPTIONS.map((option) => (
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
          description="We could not load listings right now. Please try again in a moment."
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
                  ? 'The page you opened is past the end of the listing list.'
                  : hasActiveFilters
                    ? 'Try a different search, status, category or sort, or clear the filters to see every listing.'
                    : 'Listings submitted by sellers will appear here for moderation.'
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
                ) : undefined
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
                    {data.data.map((listing) => {
                      const approving =
                        approveMutation.isPending &&
                        approveMutation.variables === listing.id;
                      const featuring =
                        featureMutation.isPending &&
                        featureMutation.variables?.listingId === listing.id;
                      const isPublic = isPublicAdminListingStatus(listing.status);
                      const canFeature = !listing.deletedAt && (isPublic || listing.isFeatured);
                      const canModerate = !listing.deletedAt && listing.status === 'pending';

                      return (
                        <TableRow key={listing.id}>
                          <TableCell className="min-w-64">
                            <div className="flex items-start gap-3">
                              <ThumbnailImage
                                src={listing.coverImage}
                                alt={listing.title}
                                className="size-12 rounded-xl"
                              />
                              <div className="min-w-0">
                                <p className="line-clamp-2 max-w-64 text-sm font-semibold">
                                  {listing.title}
                                </p>
                                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                  {listing.category.name} · {listing.location}
                                </p>
                                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                  {listing.seller.businessName ?? listing.seller.name} ·{' '}
                                  {listing.seller.email}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <AdminListingStatusBadge status={listing.status} />
                              <AdminFeaturedBadge isFeatured={listing.isFeatured} />
                              {listing.deletedAt ? <AdminRemovedBadge /> : null}
                            </div>
                            {listing.moderation.rejectionReason ? (
                              <p className="mt-1 line-clamp-2 max-w-48 text-xs leading-relaxed text-muted-foreground">
                                {listing.moderation.rejectionReason}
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
                            <div className="flex flex-wrap items-center justify-end gap-1.5">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setSelectedListingId(listing.id)}
                              >
                                Details
                              </Button>
                              {canModerate ? (
                                <>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    disabled={approving}
                                    onClick={() => void handleApprove(listing)}
                                  >
                                    {approving ? (
                                      <LoaderCircle
                                        className="animate-spin motion-reduce:animate-none"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <CircleCheck aria-hidden="true" />
                                    )}
                                    Approve
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="text-destructive hover:bg-destructive/8 hover:text-destructive"
                                    onClick={() => setPendingReject(listing)}
                                  >
                                    <CircleX aria-hidden="true" />
                                    Reject
                                  </Button>
                                </>
                              ) : null}
                              {canFeature ? (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  disabled={featuring}
                                  onClick={() => void handleToggleFeature(listing)}
                                >
                                  {featuring ? (
                                    <LoaderCircle
                                      className="animate-spin motion-reduce:animate-none"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <Star aria-hidden="true" />
                                  )}
                                  {listing.isFeatured ? 'Unfeature' : 'Feature'}
                                </Button>
                              ) : null}
                              {!listing.deletedAt ? (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon-sm"
                                  className="text-destructive hover:bg-destructive/8 hover:text-destructive"
                                  aria-label={`Remove ${listing.title}`}
                                  onClick={() => setPendingDelete(listing)}
                                >
                                  <Trash2 aria-hidden="true" />
                                </Button>
                              ) : null}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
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
                {data.data.map((listing) => {
                  const approving =
                    approveMutation.isPending && approveMutation.variables === listing.id;
                  const featuring =
                    featureMutation.isPending &&
                    featureMutation.variables?.listingId === listing.id;
                  const isPublic = isPublicAdminListingStatus(listing.status);
                  const canFeature = !listing.deletedAt && (isPublic || listing.isFeatured);
                  const canModerate = !listing.deletedAt && listing.status === 'pending';

                  return (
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
                          <p className="font-display text-lg leading-snug font-semibold">
                            {listing.title}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {listing.category.name} · {listing.location}
                          </p>
                          <p className="mt-1 font-display text-lg font-semibold">
                            {formatCurrency(listing.price, listing.currency)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        <AdminListingStatusBadge status={listing.status} />
                        <AdminFeaturedBadge isFeatured={listing.isFeatured} />
                        {listing.deletedAt ? <AdminRemovedBadge /> : null}
                      </div>

                      <p className="mt-2 text-xs text-muted-foreground">
                        {listing.seller.businessName ?? listing.seller.name} ·{' '}
                        {listing.seller.email}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {listing.views.toLocaleString('en-US')} views · Updated{' '}
                        {formatDate(listing.updatedAt)}
                        {listing.categoryId !== listing.category.id
                          ? ` · ${getCategoryName(listing.categoryId)}`
                          : ''}
                      </p>

                      {listing.moderation.rejectionReason ? (
                        <p className="mt-2 rounded-xl border border-border/80 bg-secondary/40 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                          {listing.moderation.rejectionReason}
                        </p>
                      ) : null}

                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedListingId(listing.id)}
                        >
                          Details
                        </Button>
                        {canModerate ? (
                          <>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={approving}
                              onClick={() => void handleApprove(listing)}
                            >
                              {approving ? (
                                <LoaderCircle
                                  className="animate-spin motion-reduce:animate-none"
                                  aria-hidden="true"
                                />
                              ) : (
                                <CircleCheck aria-hidden="true" />
                              )}
                              Approve
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:bg-destructive/8 hover:text-destructive"
                              onClick={() => setPendingReject(listing)}
                            >
                              <CircleX aria-hidden="true" />
                              Reject
                            </Button>
                          </>
                        ) : null}
                        {canFeature ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={featuring}
                            onClick={() => void handleToggleFeature(listing)}
                          >
                            {featuring ? (
                              <LoaderCircle
                                className="animate-spin motion-reduce:animate-none"
                                aria-hidden="true"
                              />
                            ) : (
                              <Star aria-hidden="true" />
                            )}
                            {listing.isFeatured ? 'Unfeature' : 'Feature'}
                          </Button>
                        ) : null}
                        {!listing.deletedAt ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="ml-auto text-destructive hover:bg-destructive/8 hover:text-destructive"
                            onClick={() => setPendingDelete(listing)}
                          >
                            <Trash2 aria-hidden="true" />
                            Remove
                          </Button>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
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

      <ListingDetailDialog
        open={selectedListingId !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedListingId(null);
          }
        }}
        listingId={selectedListingId ?? ''}
      />

      <ActionDialog
        open={pendingReject !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingReject(null);
          }
        }}
        title={pendingReject ? `Reject “${pendingReject.title}”?` : ''}
        description="The listing will be marked as rejected and hidden from buyers. The seller will see the rejection reason if you provide one."
        confirmLabel="Reject listing"
        pendingLabel="Rejecting…"
        variant="destructive"
        icon={CircleX}
        reason={{
          label: 'Rejection reason',
          placeholder: 'Tell the seller what needs to change before resubmitting',
          maxLength: 500,
        }}
        onConfirm={handleConfirmReject}
        errorFallback="We could not reject this listing right now. Please try again."
      />

      <ActionDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingDelete(null);
          }
        }}
        title={pendingDelete ? `Remove “${pendingDelete.title}”?` : ''}
        description="The listing will be removed from the marketplace and seller dashboard. Existing orders keep an archived record of the listing."
        confirmLabel="Remove listing"
        pendingLabel="Removing…"
        variant="destructive"
        icon={Trash2}
        reason={{
          label: 'Removal reason',
          placeholder: 'Explain why this listing is being removed',
          maxLength: 500,
        }}
        onConfirm={handleConfirmDelete}
        errorFallback="We could not remove this listing right now. Please try again."
      />
    </div>
  );
}
