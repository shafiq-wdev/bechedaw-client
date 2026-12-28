'use client';

import { useState, type FormEvent } from 'react';
import { Ban, CircleCheck, Search, ShieldCheck, Store, X } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { InlineError } from '@/components/shared/inline-error';
import { PaginationControls } from '@/components/shared/pagination-controls';
import { UserAvatar } from '@/components/shared/user-avatar';
import { Badge } from '@/components/ui/badge';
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
import { cn } from '@/lib/utils/cn';
import { formatCurrency, formatDate } from '@/lib/utils/format';
import type {
  AdminSellerSort,
  AdminSellerStatus,
  AdminSellerSummaryDto,
} from '@/types/admin';
import { useAdminSellers, useApproveAdminSeller, useBanAdminSeller } from '../hooks';
import {
  ADMIN_SELLER_SORT_OPTIONS,
  ADMIN_SELLER_STATUS_OPTIONS,
} from '../presentation';
import { ActionDialog } from './action-dialog';
import { AdminSellerStatusBadge } from './admin-badges';
import { SellerDetailDialog } from './seller-detail-dialog';

const SELLERS_PAGE_SIZE = 10;
const ALL_VALUE = 'all';

interface PendingSellerAction {
  readonly seller: AdminSellerSummaryDto;
  readonly mode: 'approve' | 'ban' | 'unban';
}

function SellersTableSkeleton() {
  return (
    <div className="grid gap-3" aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 rounded-2xl border border-border/80 bg-card p-4"
        >
          <Skeleton className="size-10 rounded-full" />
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

/** Admin seller accounts list with approval, ban and detail management. */
export function AdminSellersView() {
  const [statusFilter, setStatusFilter] = useState<AdminSellerStatus | typeof ALL_VALUE>(
    ALL_VALUE,
  );
  const [sort, setSort] = useState<AdminSellerSort>('newest');
  const [searchInput, setSearchInput] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [selectedSellerId, setSelectedSellerId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingSellerAction | null>(null);

  const sellersQuery = useAdminSellers({
    ...(statusFilter !== ALL_VALUE ? { sellerStatus: statusFilter } : {}),
    ...(q.length > 0 ? { q } : {}),
    sort,
    page,
    limit: SELLERS_PAGE_SIZE,
  });
  const approveMutation = useApproveAdminSeller();
  const banMutation = useBanAdminSeller();

  const data = sellersQuery.data;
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
    setStatusFilter(value === ALL_VALUE ? ALL_VALUE : (value as AdminSellerStatus));
    setPage(1);
  };

  const handleSortChange = (value: string) => {
    const next = ADMIN_SELLER_SORT_OPTIONS.find((option) => option.value === value);
    setSort(next?.value ?? 'newest');
    setPage(1);
  };

  const handleConfirmAction = async (reason: string) => {
    if (pendingAction === null) {
      return;
    }
    const { seller, mode } = pendingAction;
    if (mode === 'approve') {
      await approveMutation.mutateAsync(seller.id);
      toast.success('Seller approved', {
        description: `${seller.name} can now use the seller dashboard and publish listings.`,
      });
      return;
    }

    const banning = mode === 'ban';
    await banMutation.mutateAsync({
      sellerId: seller.id,
      input: {
        banned: banning,
        ...(reason.length > 0 ? { reason } : {}),
      },
    });
    toast.success(banning ? 'Seller banned' : 'Seller unbanned', {
      description: banning
        ? `${seller.name} can no longer access seller or marketplace features.`
        : `${seller.name} can use their account again.`,
    });
  };

  const actionMode = pendingAction?.mode;
  const actionSeller = pendingAction?.seller;
  const actionIsBan = actionMode === 'ban';
  const actionIsApprove = actionMode === 'approve';

  return (
    <div className="grid gap-6">
      <DashboardPageHeader
        eyebrow="Administration"
        title="Manage Sellers"
        description="Review seller accounts, approve pending sellers and moderate access to the seller dashboard."
      />

      <Card className="gap-4 p-4 shadow-soft sm:p-5">
        <form
          onSubmit={handleSearchSubmit}
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_auto] xl:items-end"
        >
          <div className="grid gap-2">
            <Label htmlFor="admin-sellers-search">Search sellers</Label>
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="admin-sellers-search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  maxLength={100}
                  placeholder="Search by name, email or business"
                  className="pl-10"
                />
              </div>
              <Button type="submit" variant="outline" className="shrink-0">
                Search
              </Button>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="admin-sellers-status-filter">Seller status</Label>
            <Select value={statusFilter} onValueChange={handleStatusChange}>
              <SelectTrigger id="admin-sellers-status-filter">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>All statuses</SelectItem>
                {ADMIN_SELLER_STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="admin-sellers-sort">Sort</Label>
            <Select value={sort} onValueChange={handleSortChange}>
              <SelectTrigger id="admin-sellers-sort">
                <SelectValue placeholder="Newest first" />
              </SelectTrigger>
              <SelectContent>
                {ADMIN_SELLER_SORT_OPTIONS.map((option) => (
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

      {sellersQuery.isPending ? (
        <SellersTableSkeleton />
      ) : sellersQuery.isError && data === undefined ? (
        <ErrorState
          title="Sellers could not be loaded"
          description="We could not load seller accounts right now. Please try again in a moment."
          error={sellersQuery.error}
          onRetry={() => void sellersQuery.refetch()}
          retryLabel="Reload sellers"
        />
      ) : data !== undefined ? (
        <div className="grid gap-4">
          {sellersQuery.isError ? (
            <InlineError
              title="Sellers could not be refreshed"
              error={sellersQuery.error}
              onRetry={() => void sellersQuery.refetch()}
            />
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <p>
              {data.meta.total === 0
                ? 'No sellers found'
                : `Showing ${data.data.length} of ${data.meta.total} ${
                    data.meta.total === 1 ? 'seller' : 'sellers'
                  }`}
            </p>
            {sellersQuery.isFetching ? <span>Updating…</span> : null}
          </div>

          {data.data.length === 0 ? (
            <EmptyState
              icon={Store}
              title={
                pageOutOfRange
                  ? 'This page has no sellers'
                  : hasActiveFilters
                    ? 'No sellers match these filters'
                    : 'No seller accounts yet'
              }
              description={
                pageOutOfRange
                  ? 'The page you opened is past the end of the seller list.'
                  : hasActiveFilters
                    ? 'Try a different search, status or sort, or clear the filters to see every seller.'
                    : 'Seller accounts appear here when buyers apply or are promoted to sellers.'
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
                  sellersQuery.isFetching && 'opacity-65',
                )}
                aria-busy={sellersQuery.isFetching}
              >
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Seller</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Listings</TableHead>
                      <TableHead>Paid sales</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.data.map((seller) => (
                      <TableRow key={seller.id}>
                        <TableCell className="min-w-56">
                          <div className="flex items-center gap-3">
                            <UserAvatar
                              name={seller.name}
                              image={seller.profileImage}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold">{seller.name}</p>
                              <p className="truncate text-xs text-muted-foreground">
                                {seller.businessName
                                  ? `${seller.businessName} · `
                                  : ''}
                                {seller.email}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <AdminSellerStatusBadge status={seller.sellerStatus} />
                            {seller.isBanned ? <Badge variant="outline">Banned</Badge> : null}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                          {seller.listingsCount.toLocaleString('en-US')}
                        </TableCell>
                        <TableCell className="text-sm font-semibold whitespace-nowrap">
                          {formatCurrency(seller.totalSales)}
                        </TableCell>
                        <TableCell className="text-xs whitespace-nowrap text-muted-foreground">
                          {formatDate(seller.createdAt)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedSellerId(seller.id)}
                            >
                              View details
                            </Button>
                            {seller.sellerStatus === 'pending' ? (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  setPendingAction({ seller, mode: 'approve' })
                                }
                              >
                                <ShieldCheck aria-hidden="true" />
                                Approve
                              </Button>
                            ) : null}
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className={cn(
                                !seller.isBanned &&
                                  'text-destructive hover:bg-destructive/8 hover:text-destructive',
                              )}
                              onClick={() =>
                                setPendingAction({
                                  seller,
                                  mode: seller.isBanned ? 'unban' : 'ban',
                                })
                              }
                            >
                              {seller.isBanned ? (
                                <CircleCheck aria-hidden="true" />
                              ) : (
                                <Ban aria-hidden="true" />
                              )}
                              {seller.isBanned ? 'Unban' : 'Ban'}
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
                  sellersQuery.isFetching && 'opacity-65',
                )}
                aria-busy={sellersQuery.isFetching}
              >
                {data.data.map((seller) => (
                  <article
                    key={seller.id}
                    className="rounded-2xl border border-border/90 bg-card p-4 shadow-soft"
                  >
                    <div className="flex items-start gap-3">
                      <UserAvatar name={seller.name} image={seller.profileImage} size="md" />
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-lg leading-snug font-semibold">
                          {seller.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {seller.businessName ? `${seller.businessName} · ` : ''}
                          {seller.email}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <AdminSellerStatusBadge status={seller.sellerStatus} />
                          {seller.isBanned ? <Badge variant="outline">Banned</Badge> : null}
                        </div>
                      </div>
                    </div>

                    <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-xl border border-border/70 bg-secondary/20 px-3 py-2">
                        <dt className="text-muted-foreground">Listings</dt>
                        <dd className="mt-0.5 text-sm font-semibold">
                          {seller.listingsCount.toLocaleString('en-US')}
                        </dd>
                      </div>
                      <div className="rounded-xl border border-border/70 bg-secondary/20 px-3 py-2">
                        <dt className="text-muted-foreground">Paid sales</dt>
                        <dd className="mt-0.5 text-sm font-semibold">
                          {formatCurrency(seller.totalSales)}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedSellerId(seller.id)}
                      >
                        View details
                      </Button>
                      {seller.sellerStatus === 'pending' ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setPendingAction({ seller, mode: 'approve' })}
                        >
                          <ShieldCheck aria-hidden="true" />
                          Approve
                        </Button>
                      ) : null}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className={cn(
                          !seller.isBanned &&
                            'text-destructive hover:bg-destructive/8 hover:text-destructive',
                        )}
                        onClick={() =>
                          setPendingAction({
                            seller,
                            mode: seller.isBanned ? 'unban' : 'ban',
                          })
                        }
                      >
                        {seller.isBanned ? (
                          <CircleCheck aria-hidden="true" />
                        ) : (
                          <Ban aria-hidden="true" />
                        )}
                        {seller.isBanned ? 'Unban' : 'Ban'}
                      </Button>
                    </div>
                  </article>
                ))}
              </div>

              <PaginationControls
                page={data.meta.page}
                totalPages={data.meta.totalPages}
                onPageChange={setPage}
                disabled={sellersQuery.isFetching}
                ariaLabel="Sellers pagination"
                className="pt-1"
              />
            </>
          )}
        </div>
      ) : null}

      <SellerDetailDialog
        open={selectedSellerId !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedSellerId(null);
          }
        }}
        sellerId={selectedSellerId ?? ''}
      />

      <ActionDialog
        open={pendingAction !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingAction(null);
          }
        }}
        title={
          actionSeller === undefined
            ? ''
            : actionIsApprove
              ? `Approve ${actionSeller.businessName ?? actionSeller.name}?`
              : actionIsBan
                ? `Ban ${actionSeller.name}?`
                : `Unban ${actionSeller.name}?`
        }
        description={
          actionIsApprove
            ? 'The seller account will be marked as approved and can access the seller dashboard to manage and publish listings.'
            : actionIsBan
              ? 'The seller account will be suspended and unable to access the seller dashboard, publish listings or make sales until unbanned.'
              : 'The seller account will be able to access the seller dashboard and marketplace features again.'
        }
        confirmLabel={
          actionIsApprove ? 'Approve seller' : actionIsBan ? 'Ban seller' : 'Unban seller'
        }
        pendingLabel={
          actionIsApprove ? 'Approving…' : actionIsBan ? 'Banning…' : 'Unbanning…'
        }
        variant={actionIsBan ? 'destructive' : 'default'}
        icon={actionIsApprove ? ShieldCheck : actionIsBan ? Ban : CircleCheck}
        {...(actionIsBan
          ? {
              reason: {
                label: 'Reason for banning',
                placeholder: 'Explain why this seller account is being suspended',
                maxLength: 500,
              },
            }
          : {})}
        onConfirm={handleConfirmAction}
        errorFallback="We could not update this seller account. Please try again."
      />
    </div>
  );
}
