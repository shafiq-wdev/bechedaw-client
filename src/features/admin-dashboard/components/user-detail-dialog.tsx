'use client';

import { useState, type ReactNode } from 'react';
import { Ban, CircleCheck, PackageSearch, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { FormAlert } from '@/components/shared/form-alert';
import { InlineError } from '@/components/shared/inline-error';
import { PaginationControls } from '@/components/shared/pagination-controls';
import { ThumbnailImage } from '@/components/shared/thumbnail-image';
import { UserAvatar } from '@/components/shared/user-avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils/format';
import { useAdminUser, useBanAdminUser, usePromoteAdminUser } from '../hooks';
import {
  ADMIN_ROLE_LABELS,
  formatAdminOrderReference,
  getAdminSellerStatusLabel,
  getAdminSellerStatusVariant,
} from '../presentation';
import { ActionDialog } from './action-dialog';
import {
  AdminAccountStatusBadge,
  AdminOrderStatusBadge,
  AdminPaymentStatusBadge,
  AdminRoleBadge,
  AdminSellerStatusBadge,
} from './admin-badges';

const ORDERS_PAGE_SIZE = 5;

type DetailAction = 'ban' | 'promote' | null;

interface UserDetailDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly userId: string;
}

function DetailRow({
  label,
  children,
}: {
  readonly label: string;
  readonly children: ReactNode;
}) {
  return (
    <div className="grid gap-0.5 rounded-xl border border-border/70 bg-secondary/20 px-3 py-2.5">
      <dt className="text-[0.68rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="text-sm break-words text-foreground">{children}</dd>
    </div>
  );
}

function UserDetailSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="grid gap-4">
      <span className="sr-only">Loading user details…</span>
      <div className="flex items-center gap-3" aria-hidden="true">
        <Skeleton className="size-14 rounded-full" />
        <div className="grid flex-1 gap-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3 w-56" />
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-16 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-28 rounded-xl" aria-hidden="true" />
    </div>
  );
}

function UserDetailDialogBody({
  userId,
  onClose,
}: {
  readonly userId: string;
  readonly onClose: () => void;
}) {
  const [ordersPage, setOrdersPage] = useState(1);
  const [action, setAction] = useState<DetailAction>(null);

  const detailQuery = useAdminUser(userId, { ordersPage, ordersLimit: ORDERS_PAGE_SIZE });
  const banMutation = useBanAdminUser();
  const promoteMutation = usePromoteAdminUser();

  const data = detailQuery.data;
  const user = data?.user;

  const handleToggleBan = async (reason: string) => {
    if (user === undefined) {
      return;
    }
    const nextBanned = !user.isBanned;
    await banMutation.mutateAsync({
      userId,
      input: {
        banned: nextBanned,
        ...(reason.length > 0 ? { reason } : {}),
      },
    });
    toast.success(nextBanned ? 'User banned' : 'User unbanned', {
      description: nextBanned
        ? `${user.name} can no longer access marketplace features.`
        : `${user.name} can use their account again.`,
    });
  };

  const handlePromote = async (note: string) => {
    if (user === undefined) {
      return;
    }
    await promoteMutation.mutateAsync({
      userId,
      input: note.length > 0 ? { note } : {},
    });
    toast.success('User promoted to seller', {
      description: `${user.name} now has an approved seller account.`,
    });
    onClose();
  };

  const banTitle =
    user?.isBanned === true ? `Unban ${user.name}?` : `Ban ${user?.name ?? 'this user'}?`;
  const banDescription =
    user?.isBanned === true
      ? 'The account will be able to sign in and use marketplace features again. Any previous ban reason will be cleared.'
      : 'The account will be suspended and unable to place orders, manage their wishlist or access dashboard features until unbanned.';

  return (
    <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
      {detailQuery.isPending ? (
        <>
          <DialogHeader>
            <DialogTitle>User details</DialogTitle>
            <DialogDescription>Loading account information…</DialogDescription>
          </DialogHeader>
          <UserDetailSkeleton />
        </>
      ) : detailQuery.isError && data === undefined ? (
        <>
          <DialogHeader>
            <DialogTitle>User details</DialogTitle>
            <DialogDescription>The account could not be loaded.</DialogDescription>
          </DialogHeader>
          <ErrorState
            title="User could not be loaded"
            description="We could not load this user account right now. It may have been promoted or removed."
            error={detailQuery.error}
            onRetry={() => void detailQuery.refetch()}
            retryLabel="Reload user"
            className="shadow-none"
          />
        </>
      ) : data !== undefined && user !== undefined ? (
        <>
          <DialogHeader>
            <div className="flex items-start gap-3">
              <UserAvatar name={user.name} image={user.profileImage} size="lg" />
              <div className="min-w-0 flex-1">
                <DialogTitle className="truncate">{user.name}</DialogTitle>
                <DialogDescription className="truncate">{user.email}</DialogDescription>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <AdminAccountStatusBadge isBanned={user.isBanned} />
                  <AdminRoleBadge role={user.role} />
                  <AdminSellerStatusBadge status={user.sellerStatus} />
                </div>
              </div>
            </div>
          </DialogHeader>

          {detailQuery.isError ? (
            <InlineError
              title="User details could not be refreshed"
              error={detailQuery.error}
              onRetry={() => void detailQuery.refetch()}
            />
          ) : null}

          {user.isBanned ? (
            <FormAlert
              variant="warning"
              title="Account suspended"
              message={[
                user.banReason ?? 'No reason was recorded.',
                user.bannedAt ? `Banned ${formatDateTime(user.bannedAt)}` : null,
              ]
                .filter(Boolean)
                .join(' · ')}
            />
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={user.isBanned ? 'outline' : 'destructive'}
              onClick={() => setAction('ban')}
            >
              {user.isBanned ? (
                <CircleCheck aria-hidden="true" />
              ) : (
                <Ban aria-hidden="true" />
              )}
              {user.isBanned ? 'Unban user' : 'Ban user'}
            </Button>
            <Button type="button" variant="outline" onClick={() => setAction('promote')}>
              <UserCheck aria-hidden="true" />
              Promote to seller
            </Button>
          </div>

          <section aria-label="Account details" className="grid gap-3">
            <h3 className="font-display text-lg font-semibold tracking-[-0.01em]">
              Account profile
            </h3>
            <dl className="grid gap-2 sm:grid-cols-2">
              <DetailRow label="Phone">{user.phone ?? 'Not provided'}</DetailRow>
              <DetailRow label="Address">{user.address ?? 'Not provided'}</DetailRow>
              <DetailRow label="Role">
                {ADMIN_ROLE_LABELS[user.role] ?? user.role}
                {user.role === 'user' ? ' · can be promoted to seller' : ''}
              </DetailRow>
              <DetailRow label="Seller status">
                <span className="inline-flex items-center gap-2">
                  <Badge variant={getAdminSellerStatusVariant(user.sellerStatus)}>
                    {getAdminSellerStatusLabel(user.sellerStatus)}
                  </Badge>
                </span>
              </DetailRow>
              {user.businessName ? (
                <DetailRow label="Business name">{user.businessName}</DetailRow>
              ) : null}
              {user.businessDescription ? (
                <DetailRow label="Business description">{user.businessDescription}</DetailRow>
              ) : null}
              <DetailRow label="Orders placed">
                {user.ordersCount.toLocaleString('en-US')}
              </DetailRow>
              <DetailRow label="Wishlist items">
                {user.wishlistCount.toLocaleString('en-US')}
              </DetailRow>
              <DetailRow label="Joined">{formatDate(user.createdAt)}</DetailRow>
              <DetailRow label="Last updated">{formatDateTime(user.updatedAt)}</DetailRow>
            </dl>
          </section>

          <section aria-label="Recent orders" className="grid gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-semibold tracking-[-0.01em]">
                Recent orders
              </h3>
              <p className="text-xs text-muted-foreground">
                {data.ordersMeta.total === 0
                  ? 'No orders placed'
                  : `${data.ordersMeta.total} ${
                      data.ordersMeta.total === 1 ? 'order' : 'orders'
                    } total`}
              </p>
            </div>

            {data.orders.length === 0 ? (
              <EmptyState
                icon={PackageSearch}
                title={ordersPage > 1 ? 'No orders on this page' : 'No orders yet'}
                description={
                  ordersPage > 1
                    ? 'This page is past the end of the account order history.'
                    : 'Orders placed by this buyer will appear here once checkout is completed.'
                }
                action={
                  ordersPage > 1 ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        setOrdersPage(Math.max(1, data.ordersMeta.totalPages || 1))
                      }
                    >
                      Go to last page
                    </Button>
                  ) : undefined
                }
                className="bg-card/60 py-8"
              />
            ) : (
              <>
                <ul className="grid gap-2">
                  {data.orders.map((order) => (
                    <li
                      key={order.id}
                      className="flex flex-wrap items-start gap-3 rounded-xl border border-border/80 bg-card p-3"
                    >
                      <ThumbnailImage
                        src={order.listing.image}
                        alt={order.listing.title}
                        className="size-12 rounded-lg"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="min-w-0 truncate text-sm font-semibold">
                            {order.listing.title}
                          </p>
                          <AdminOrderStatusBadge status={order.status} />
                          <AdminPaymentStatusBadge paymentStatus={order.paymentStatus} />
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {formatAdminOrderReference(order.id)} ·{' '}
                          {order.seller.businessName ?? 'Seller'} · {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <p className="text-sm font-semibold whitespace-nowrap">
                        {formatCurrency(order.amount, order.currency)}
                      </p>
                    </li>
                  ))}
                </ul>
                <PaginationControls
                  page={data.ordersMeta.page}
                  totalPages={data.ordersMeta.totalPages}
                  onPageChange={setOrdersPage}
                  disabled={detailQuery.isFetching}
                  ariaLabel="User orders pagination"
                />
              </>
            )}
          </section>

          <ActionDialog
            open={action === 'ban'}
            onOpenChange={(nextOpen) => setAction(nextOpen ? 'ban' : null)}
            title={banTitle}
            description={banDescription}
            confirmLabel={user.isBanned ? 'Unban user' : 'Ban user'}
            pendingLabel={user.isBanned ? 'Unbanning…' : 'Banning…'}
            variant={user.isBanned ? 'default' : 'destructive'}
            icon={user.isBanned ? CircleCheck : Ban}
            {...(user.isBanned
              ? {}
              : {
                  reason: {
                    label: 'Reason for banning',
                    placeholder: 'Explain why this account is being suspended',
                    maxLength: 500,
                  },
                })}
            onConfirm={handleToggleBan}
            errorFallback="We could not update this account's ban status. Please try again."
          />

          <ActionDialog
            open={action === 'promote'}
            onOpenChange={(nextOpen) => setAction(nextOpen ? 'promote' : null)}
            title={`Promote ${user.name} to seller?`}
            description="The buyer account becomes an approved seller with access to the seller dashboard. It will no longer appear in the buyer users list."
            confirmLabel="Promote to seller"
            pendingLabel="Promoting…"
            icon={UserCheck}
            reason={{
              label: 'Promotion note',
              placeholder: 'Optional internal note about this promotion',
              maxLength: 1000,
            }}
            onConfirm={handlePromote}
            errorFallback="We could not promote this account right now. Please try again."
          />
        </>
      ) : null}
    </DialogContent>
  );
}

/** Details, moderation and promotion dialog for a buyer account. */
export function UserDetailDialog({ open, onOpenChange, userId }: UserDetailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && userId.length > 0 ? (
        <UserDetailDialogBody key={userId} userId={userId} onClose={() => onOpenChange(false)} />
      ) : null}
    </Dialog>
  );
}
