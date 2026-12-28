'use client';

import { useState, type FormEvent } from 'react';
import { Ban, CircleCheck, Search, UsersRound, X } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { InlineError } from '@/components/shared/inline-error';
import { PaginationControls } from '@/components/shared/pagination-controls';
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
import { cn } from '@/lib/utils/cn';
import { formatDate } from '@/lib/utils/format';
import type { AdminUserSort, AdminUserSummaryDto } from '@/types/admin';
import { useAdminUsers, useBanAdminUser } from '../hooks';
import { ADMIN_USER_SORT_OPTIONS } from '../presentation';
import { ActionDialog } from './action-dialog';
import { AdminAccountStatusBadge } from './admin-badges';
import { UserDetailDialog } from './user-detail-dialog';

const USERS_PAGE_SIZE = 10;

interface PendingBanAction {
  readonly user: AdminUserSummaryDto;
  readonly mode: 'ban' | 'unban';
}

function UsersTableSkeleton() {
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

/** Admin buyer accounts list with search, sort, paging and moderation actions. */
export function AdminUsersView() {
  const [sort, setSort] = useState<AdminUserSort>('newest');
  const [searchInput, setSearchInput] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [pendingBan, setPendingBan] = useState<PendingBanAction | null>(null);

  const usersQuery = useAdminUsers({
    ...(q.length > 0 ? { q } : {}),
    sort,
    page,
    limit: USERS_PAGE_SIZE,
  });
  const banMutation = useBanAdminUser();

  const data = usersQuery.data;
  const totalPages = data?.meta.totalPages ?? 0;
  const pageOutOfRange =
    data !== undefined &&
    data.data.length === 0 &&
    page > 1 &&
    (totalPages === 0 || page > totalPages);
  const recoveryPage = totalPages > 0 ? totalPages : 1;
  const hasActiveFilters = sort !== 'newest' || q.length > 0;

  const clearFilters = () => {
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

  const handleSortChange = (value: string) => {
    const next = ADMIN_USER_SORT_OPTIONS.find((option) => option.value === value);
    setSort(next?.value ?? 'newest');
    setPage(1);
  };

  const handleConfirmBan = async (reason: string) => {
    if (pendingBan === null) {
      return;
    }
    const banning = pendingBan.mode === 'ban';
    await banMutation.mutateAsync({
      userId: pendingBan.user.id,
      input: {
        banned: banning,
        ...(reason.length > 0 ? { reason } : {}),
      },
    });
    toast.success(banning ? 'User banned' : 'User unbanned', {
      description: banning
        ? `${pendingBan.user.name} can no longer access marketplace features.`
        : `${pendingBan.user.name} can use their account again.`,
    });
  };

  const banning = pendingBan?.mode === 'ban';

  return (
    <div className="grid gap-6">
      <DashboardPageHeader
        eyebrow="Administration"
        title="Manage Users"
        description="Search buyer accounts, review their order history and take action on suspicious or abusive accounts."
      />

      <Card className="gap-4 p-4 shadow-soft sm:p-5">
        <form
          onSubmit={handleSearchSubmit}
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1.5fr_1fr_auto] xl:items-end"
        >
          <div className="grid gap-2">
            <Label htmlFor="admin-users-search">Search users</Label>
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="admin-users-search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  maxLength={100}
                  placeholder="Search by name or email"
                  className="pl-10"
                />
              </div>
              <Button type="submit" variant="outline" className="shrink-0">
                Search
              </Button>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="admin-users-sort">Sort</Label>
            <Select value={sort} onValueChange={handleSortChange}>
              <SelectTrigger id="admin-users-sort">
                <SelectValue placeholder="Newest first" />
              </SelectTrigger>
              <SelectContent>
                {ADMIN_USER_SORT_OPTIONS.map((option) => (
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

      {usersQuery.isPending ? (
        <UsersTableSkeleton />
      ) : usersQuery.isError && data === undefined ? (
        <ErrorState
          title="Users could not be loaded"
          description="We could not load user accounts right now. Please try again in a moment."
          error={usersQuery.error}
          onRetry={() => void usersQuery.refetch()}
          retryLabel="Reload users"
        />
      ) : data !== undefined ? (
        <div className="grid gap-4">
          {usersQuery.isError ? (
            <InlineError
              title="Users could not be refreshed"
              error={usersQuery.error}
              onRetry={() => void usersQuery.refetch()}
            />
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <p>
              {data.meta.total === 0
                ? 'No users found'
                : `Showing ${data.data.length} of ${data.meta.total} ${
                    data.meta.total === 1 ? 'user' : 'users'
                  }`}
            </p>
            {usersQuery.isFetching ? <span>Updating…</span> : null}
          </div>

          {data.data.length === 0 ? (
            <EmptyState
              icon={UsersRound}
              title={
                pageOutOfRange
                  ? 'This page has no users'
                  : hasActiveFilters
                    ? 'No users match these filters'
                    : 'No buyer accounts yet'
              }
              description={
                pageOutOfRange
                  ? 'The page you opened is past the end of the user list.'
                  : hasActiveFilters
                    ? 'Try a different search or sort, or clear the filters to see every buyer account.'
                    : 'Buyer accounts will appear here after customers register.'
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
                  usersQuery.isFetching && 'opacity-65',
                )}
                aria-busy={usersQuery.isFetching}
              >
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Orders</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.data.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="min-w-48">
                          <div className="flex items-center gap-3">
                            <UserAvatar
                              name={user.name}
                              image={user.profileImage}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold">{user.name}</p>
                              <p className="truncate text-xs text-muted-foreground">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                          {user.phone ?? '—'}
                        </TableCell>
                        <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                          {user.ordersCount.toLocaleString('en-US')}
                        </TableCell>
                        <TableCell>
                          <AdminAccountStatusBadge isBanned={user.isBanned} />
                        </TableCell>
                        <TableCell className="text-xs whitespace-nowrap text-muted-foreground">
                          {formatDate(user.createdAt)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedUserId(user.id)}
                            >
                              View details
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className={cn(
                                !user.isBanned &&
                                  'text-destructive hover:bg-destructive/8 hover:text-destructive',
                              )}
                              onClick={() =>
                                setPendingBan({
                                  user,
                                  mode: user.isBanned ? 'unban' : 'ban',
                                })
                              }
                            >
                              {user.isBanned ? (
                                <CircleCheck aria-hidden="true" />
                              ) : (
                                <Ban aria-hidden="true" />
                              )}
                              {user.isBanned ? 'Unban' : 'Ban'}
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
                  usersQuery.isFetching && 'opacity-65',
                )}
                aria-busy={usersQuery.isFetching}
              >
                {data.data.map((user) => (
                  <article
                    key={user.id}
                    className="rounded-2xl border border-border/90 bg-card p-4 shadow-soft"
                  >
                    <div className="flex items-start gap-3">
                      <UserAvatar name={user.name} image={user.profileImage} size="md" />
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-lg leading-snug font-semibold">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <AdminAccountStatusBadge isBanned={user.isBanned} />
                          <span className="text-xs text-muted-foreground">
                            Joined {formatDate(user.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-xl border border-border/70 bg-secondary/20 px-3 py-2">
                        <dt className="text-muted-foreground">Orders</dt>
                        <dd className="mt-0.5 text-sm font-semibold">
                          {user.ordersCount.toLocaleString('en-US')}
                        </dd>
                      </div>
                      <div className="rounded-xl border border-border/70 bg-secondary/20 px-3 py-2">
                        <dt className="text-muted-foreground">Phone</dt>
                        <dd className="mt-0.5 truncate text-sm font-semibold">
                          {user.phone ?? '—'}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedUserId(user.id)}
                      >
                        View details
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className={cn(
                          !user.isBanned &&
                            'text-destructive hover:bg-destructive/8 hover:text-destructive',
                        )}
                        onClick={() =>
                          setPendingBan({
                            user,
                            mode: user.isBanned ? 'unban' : 'ban',
                          })
                        }
                      >
                        {user.isBanned ? (
                          <CircleCheck aria-hidden="true" />
                        ) : (
                          <Ban aria-hidden="true" />
                        )}
                        {user.isBanned ? 'Unban' : 'Ban'}
                      </Button>
                    </div>
                  </article>
                ))}
              </div>

              <PaginationControls
                page={data.meta.page}
                totalPages={data.meta.totalPages}
                onPageChange={setPage}
                disabled={usersQuery.isFetching}
                ariaLabel="Users pagination"
                className="pt-1"
              />
            </>
          )}
        </div>
      ) : null}

      <UserDetailDialog
        open={selectedUserId !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedUserId(null);
          }
        }}
        userId={selectedUserId ?? ''}
      />

      <ActionDialog
        open={pendingBan !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingBan(null);
          }
        }}
        title={
          pendingBan === null
            ? ''
            : banning
              ? `Ban ${pendingBan.user.name}?`
              : `Unban ${pendingBan.user.name}?`
        }
        description={
          banning
            ? 'The account will be suspended and unable to place orders, manage their wishlist or access dashboard features until unbanned.'
            : 'The account will be able to sign in and use marketplace features again. Any previous ban reason will be cleared.'
        }
        confirmLabel={banning ? 'Ban user' : 'Unban user'}
        pendingLabel={banning ? 'Banning…' : 'Unbanning…'}
        variant={banning ? 'destructive' : 'default'}
        icon={banning ? Ban : CircleCheck}
        {...(banning
          ? {
              reason: {
                label: 'Reason for banning',
                placeholder: 'Explain why this account is being suspended',
                maxLength: 500,
              },
            }
          : {})}
        onConfirm={handleConfirmBan}
        errorFallback="We could not update this account's ban status. Please try again."
      />
    </div>
  );
}
