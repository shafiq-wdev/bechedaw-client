'use client';

import { useState } from 'react';
import { Ban, CircleCheck, PackageSearch, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { FormAlert } from '@/components/shared/form-alert';
import { InlineError } from '@/components/shared/inline-error';
import { PaginationControls } from '@/components/shared/pagination-controls';
import { ThumbnailImage } from '@/components/shared/thumbnail-image';
import { UserAvatar } from '@/components/shared/user-avatar';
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
import {
  useAdminSellerDetail,
  useApproveAdminSeller,
  useBanAdminSeller,
} from '../hooks';
import {
  formatAdminCondition,
  formatAdminOrderReference,
  getAdminSellerStatusLabel,
} from '../presentation';
import { ActionDialog } from './action-dialog';
import {
  AdminAccountStatusBadge,
  AdminFeaturedBadge,
  AdminListingStatusBadge,
  AdminOrderStatusBadge,
  AdminPaymentStatusBadge,
  AdminSellerStatusBadge,
} from './admin-badges';

type SellerDetailAction = 'approve' | 'ban' | null;

interface SellerDetailDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly sellerId: string;
}

function SellerDetailSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="grid gap-4">
      <span className="sr-only">Loading seller details…</span>
      <div className="flex items-center gap-3" aria-hidden="true">
        <Skeleton className="size-14 rounded-full" />
        <div className="grid flex-1 gap-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3 w-56" />
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-3" aria-hidden="true">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-20 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-40 rounded-xl" aria-hidden="true" />
      <Skeleton className="h-32 rounded-xl" aria-hidden="true" />
    </div>
  );
}

function SellerDetailDialogBody({ sellerId }: { readonly sellerId: string }) {
  const [listingsPage, setListingsPage] = useState(1);
  const [salesPage, setSalesPage] = useState(1);
  const [action, setAction] = useState<SellerDetailAction>(null);

  const detailQuery = useAdminSellerDetail(sellerId, { listingsPage, salesPage });
  const approveMutation = useApproveAdminSeller();
  const banMutation = useBanAdminSeller();

  const data = detailQuery.data;
  const seller = data?.seller;

  const handleApprove = async () => {
    if (seller === undefined) {
      return;
    }
    await approveMutation.mutateAsync(sellerId);
    toast.success('Seller approved', {
      description: `${seller.name} can now use the seller dashboard and publish listings.`,
    });
  };

  const handleToggleBan = async (reason: string) => {
    if (seller === undefined) {
      return;
    }
    const nextBanned = !seller.isBanned;
    await banMutation.mutateAsync({
      sellerId,
      input: {
        banned: nextBanned,
        ...(reason.length > 0 ? { reason } : {}),
      },
    });
    toast.success(nextBanned ? 'Seller banned' : 'Seller unbanned', {
      description: nextBanned
        ? `${seller.name} can no longer access seller or marketplace features.`
        : `${seller.name} can use their account again.`,
    });
  };

  const banning = seller?.isBanned === false;

  return (
    <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
      {detailQuery.isPending ? (
        <>
          <DialogHeader>
            <DialogTitle>Seller details</DialogTitle>
            <DialogDescription>Loading seller information…</DialogDescription>
          </DialogHeader>
          <SellerDetailSkeleton />
        </>
      ) : detailQuery.isError && data === undefined ? (
        <>
          <DialogHeader>
            <DialogTitle>Seller details</DialogTitle>
            <DialogDescription>The seller account could not be loaded.</DialogDescription>
          </DialogHeader>
          <ErrorState
            title="Seller could not be loaded"
            description="We could not load this seller account right now. It may have been removed or changed."
            error={detailQuery.error}
            onRetry={() => void detailQuery.refetch()}
            retryLabel="Reload seller"
            className="shadow-none"
          />
        </>
      ) : data !== undefined && seller !== undefined ? (
        <>
          <DialogHeader>
            <div className="flex items-start gap-3">
              <UserAvatar name={seller.name} image={seller.profileImage} size="lg" />
              <div className="min-w-0 flex-1">
                <DialogTitle className="truncate">{seller.name}</DialogTitle>
                <DialogDescription className="truncate">
                  {seller.businessName ? `${seller.businessName} · ` : ''}
                  {seller.email}
                </DialogDescription>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <AdminSellerStatusBadge status={seller.sellerStatus} />
                  <AdminAccountStatusBadge isBanned={seller.isBanned} />
                </div>
              </div>
            </div>
          </DialogHeader>

          {detailQuery.isError ? (
            <InlineError
              title="Seller details could not be refreshed"
              error={detailQuery.error}
              onRetry={() => void detailQuery.refetch()}
            />
          ) : null}

          {seller.isBanned ? (
            <FormAlert
              variant="warning"
              title="Seller account suspended"
              message="This seller cannot access the seller dashboard or sell on Bechedaw while banned. Unban the account to restore access."
            />
          ) : null}

          <div className="flex flex-wrap gap-2">
            {seller.sellerStatus === 'pending' ? (
              <Button type="button" onClick={() => setAction('approve')}>
                <ShieldCheck aria-hidden="true" />
                Approve seller
              </Button>
            ) : null}
            <Button
              type="button"
              variant={seller.isBanned ? 'outline' : 'destructive'}
              onClick={() => setAction('ban')}
            >
              {seller.isBanned ? (
                <CircleCheck aria-hidden="true" />
              ) : (
                <Ban aria-hidden="true" />
              )}
              {seller.isBanned ? 'Unban seller' : 'Ban seller'}
            </Button>
          </div>

          <dl className="grid gap-2 sm:grid-cols-3">
            <div className="rounded-xl border border-border/70 bg-secondary/20 px-3 py-2.5">
              <dt className="text-[0.68rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                Listings
              </dt>
              <dd className="mt-1 font-display text-2xl font-semibold">
                {data.stats.listingsCount.toLocaleString('en-US')}
              </dd>
            </div>
            <div className="rounded-xl border border-border/70 bg-secondary/20 px-3 py-2.5">
              <dt className="text-[0.68rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                Sales
              </dt>
              <dd className="mt-1 font-display text-2xl font-semibold">
                {data.stats.salesCount.toLocaleString('en-US')}
              </dd>
            </div>
            <div className="rounded-xl border border-border/70 bg-secondary/20 px-3 py-2.5">
              <dt className="text-[0.68rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                Paid sales value
              </dt>
              <dd className="mt-1 font-display text-2xl font-semibold">
                {formatCurrency(data.stats.totalSales)}
              </dd>
            </div>
          </dl>

          <section aria-label="Seller profile" className="grid gap-3">
            <h3 className="font-display text-lg font-semibold tracking-[-0.01em]">
              Seller profile
            </h3>
            <dl className="grid gap-2 sm:grid-cols-2">
              <div className="grid gap-0.5 rounded-xl border border-border/70 bg-secondary/20 px-3 py-2.5">
                <dt className="text-[0.68rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                  Business name
                </dt>
                <dd className="text-sm break-words text-foreground">
                  {seller.businessName ?? 'Not provided'}
                </dd>
              </div>
              <div className="grid gap-0.5 rounded-xl border border-border/70 bg-secondary/20 px-3 py-2.5">
                <dt className="text-[0.68rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                  Phone
                </dt>
                <dd className="text-sm break-words text-foreground">
                  {seller.phone ?? 'Not provided'}
                </dd>
              </div>
              <div className="grid gap-0.5 rounded-xl border border-border/70 bg-secondary/20 px-3 py-2.5">
                <dt className="text-[0.68rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                  Seller status
                </dt>
                <dd className="text-sm text-foreground">
                  {getAdminSellerStatusLabel(seller.sellerStatus)}
                </dd>
              </div>
              <div className="grid gap-0.5 rounded-xl border border-border/70 bg-secondary/20 px-3 py-2.5">
                <dt className="text-[0.68rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                  Joined
                </dt>
                <dd className="text-sm text-foreground">{formatDate(seller.createdAt)}</dd>
              </div>
            </dl>
          </section>

          <section aria-label="Seller listings" className="grid gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-semibold tracking-[-0.01em]">
                Listings
              </h3>
              <p className="text-xs text-muted-foreground">
                {data.listingsMeta.total === 0
                  ? 'No listings'
                  : `${data.listingsMeta.total} ${
                      data.listingsMeta.total === 1 ? 'listing' : 'listings'
                    } total`}
              </p>
            </div>

            {data.listings.length === 0 ? (
              <EmptyState
                icon={PackageSearch}
                title={listingsPage > 1 ? 'No listings on this page' : 'No listings yet'}
                description={
                  listingsPage > 1
                    ? 'This page is past the end of the seller listing history.'
                    : 'Listings published by this seller will appear here.'
                }
                action={
                  listingsPage > 1 ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        setListingsPage(Math.max(1, data.listingsMeta.totalPages || 1))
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
                  {data.listings.map((listing) => (
                    <li
                      key={listing.id}
                      className="flex flex-wrap items-start gap-3 rounded-xl border border-border/80 bg-card p-3"
                    >
                      <ThumbnailImage
                        src={listing.coverImage}
                        alt={listing.title}
                        className="size-12 rounded-lg"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="min-w-0 truncate text-sm font-semibold">
                            {listing.title}
                          </p>
                          <AdminListingStatusBadge status={listing.status} />
                          <AdminFeaturedBadge isFeatured={listing.isFeatured} />
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {formatCurrency(listing.price, listing.currency)} ·{' '}
                          {formatAdminCondition(listing.condition)} · {listing.location} ·{' '}
                          {listing.views.toLocaleString('en-US')} views · Created{' '}
                          {formatDate(listing.createdAt)}
                        </p>
                        {listing.rejectionReason ? (
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            Rejection reason: {listing.rejectionReason}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
                <PaginationControls
                  page={data.listingsMeta.page}
                  totalPages={data.listingsMeta.totalPages}
                  onPageChange={setListingsPage}
                  disabled={detailQuery.isFetching}
                  ariaLabel="Seller listings pagination"
                />
              </>
            )}
          </section>

          <section aria-label="Seller sales" className="grid gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-semibold tracking-[-0.01em]">Sales</h3>
              <p className="text-xs text-muted-foreground">
                {data.salesMeta.total === 0
                  ? 'No sales'
                  : `${data.salesMeta.total} ${
                      data.salesMeta.total === 1 ? 'sale' : 'sales'
                    } total`}
              </p>
            </div>

            {data.sales.length === 0 ? (
              <EmptyState
                icon={PackageSearch}
                title={salesPage > 1 ? 'No sales on this page' : 'No sales yet'}
                description={
                  salesPage > 1
                    ? 'This page is past the end of the seller sales history.'
                    : 'Orders placed for this seller’s listings will appear here.'
                }
                action={
                  salesPage > 1 ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSalesPage(Math.max(1, data.salesMeta.totalPages || 1))}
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
                  {data.sales.map((sale) => (
                    <li
                      key={sale.id}
                      className="flex flex-wrap items-start gap-3 rounded-xl border border-border/80 bg-card p-3"
                    >
                      <ThumbnailImage
                        src={sale.listing.image}
                        alt={sale.listing.title}
                        className="size-12 rounded-lg"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="min-w-0 truncate text-sm font-semibold">
                            {sale.listing.title}
                          </p>
                          <AdminOrderStatusBadge status={sale.status} />
                          <AdminPaymentStatusBadge paymentStatus={sale.paymentStatus} />
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {formatAdminOrderReference(sale.id)} · Buyer: {sale.buyer.name}
                          {sale.buyer.email ? ` (${sale.buyer.email})` : ''} ·{' '}
                          {formatDateTime(sale.createdAt)}
                        </p>
                      </div>
                      <p className="text-sm font-semibold whitespace-nowrap">
                        {formatCurrency(sale.amount, sale.currency)}
                      </p>
                    </li>
                  ))}
                </ul>
                <PaginationControls
                  page={data.salesMeta.page}
                  totalPages={data.salesMeta.totalPages}
                  onPageChange={setSalesPage}
                  disabled={detailQuery.isFetching}
                  ariaLabel="Seller sales pagination"
                />
              </>
            )}
          </section>

          <ActionDialog
            open={action === 'ban'}
            onOpenChange={(nextOpen) => setAction(nextOpen ? 'ban' : null)}
            title={
              seller.isBanned
                ? `Unban ${seller.name}?`
                : `Ban ${seller.name}?`
            }
            description={
              seller.isBanned
                ? 'The seller account will be able to access the seller dashboard and marketplace features again.'
                : 'The seller account will be suspended and unable to access the seller dashboard, publish listings or make sales until unbanned.'
            }
            confirmLabel={seller.isBanned ? 'Unban seller' : 'Ban seller'}
            pendingLabel={seller.isBanned ? 'Unbanning…' : 'Banning…'}
            variant={seller.isBanned ? 'default' : 'destructive'}
            icon={seller.isBanned ? CircleCheck : Ban}
            {...(banning
              ? {
                  reason: {
                    label: 'Reason for banning',
                    placeholder: 'Explain why this seller account is being suspended',
                    maxLength: 500,
                  },
                }
              : {})}
            onConfirm={handleToggleBan}
            errorFallback="We could not update this seller account. Please try again."
          />

          <ActionDialog
            open={action === 'approve'}
            onOpenChange={(nextOpen) => setAction(nextOpen ? 'approve' : null)}
            title={`Approve ${seller.businessName ?? seller.name}?`}
            description="The seller account will be marked as approved and can access the seller dashboard to manage and publish listings."
            confirmLabel="Approve seller"
            pendingLabel="Approving…"
            icon={ShieldCheck}
            onConfirm={handleApprove}
            errorFallback="We could not approve this seller right now. Please try again."
          />
        </>
      ) : null}
    </DialogContent>
  );
}

/** Details, approval and moderation dialog for a seller account. */
export function SellerDetailDialog({ open, onOpenChange, sellerId }: SellerDetailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && sellerId.length > 0 ? (
        <SellerDetailDialogBody key={sellerId} sellerId={sellerId} />
      ) : null}
    </Dialog>
  );
}
