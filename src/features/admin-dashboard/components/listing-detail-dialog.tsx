'use client';

import Link from 'next/link';
import { ExternalLink, ImageOff } from 'lucide-react';
import { ErrorState } from '@/components/shared/error-state';
import { FormAlert } from '@/components/shared/form-alert';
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
import { useAdminListing } from '../hooks';
import {
  ADMIN_LISTING_STATUS_LABELS,
  formatAdminCondition,
  isPublicAdminListingStatus,
} from '../presentation';
import {
  AdminFeaturedBadge,
  AdminListingStatusBadge,
  AdminRemovedBadge,
} from './admin-badges';

interface ListingDetailDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly listingId: string;
}

function ListingDetailSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="grid gap-4">
      <span className="sr-only">Loading listing details…</span>
      <div className="grid grid-cols-3 gap-2" aria-hidden="true">
        <Skeleton className="aspect-square rounded-xl" />
        <Skeleton className="aspect-square rounded-xl" />
        <Skeleton className="aspect-square rounded-xl" />
      </div>
      <Skeleton className="h-6 w-2/3" aria-hidden="true" />
      <Skeleton className="h-4 w-1/3" aria-hidden="true" />
      <Skeleton className="h-28 rounded-xl" aria-hidden="true" />
    </div>
  );
}

function ListingDetailDialogBody({ listingId }: { readonly listingId: string }) {
  const listingQuery = useAdminListing(listingId);
  const listing = listingQuery.data;

  return (
    <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
      {listingQuery.isPending ? (
        <>
          <DialogHeader>
            <DialogTitle>Listing details</DialogTitle>
            <DialogDescription>Loading listing information…</DialogDescription>
          </DialogHeader>
          <ListingDetailSkeleton />
        </>
      ) : listingQuery.isError && listing === undefined ? (
        <>
          <DialogHeader>
            <DialogTitle>Listing details</DialogTitle>
            <DialogDescription>The listing could not be loaded.</DialogDescription>
          </DialogHeader>
          <ErrorState
            title="Listing could not be loaded"
            description="We could not load this listing right now. Please try again in a moment."
            error={listingQuery.error}
            onRetry={() => void listingQuery.refetch()}
            retryLabel="Reload listing"
            className="shadow-none"
          />
        </>
      ) : listing !== undefined ? (
        <>
          <DialogHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <DialogTitle>{listing.title}</DialogTitle>
                <DialogDescription>
                  {listing.category.name} · {listing.location} · Listed{' '}
                  {formatDate(listing.createdAt)}
                </DialogDescription>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <AdminListingStatusBadge status={listing.status} />
                  <AdminFeaturedBadge isFeatured={listing.isFeatured} />
                  {listing.deletedAt ? <AdminRemovedBadge /> : null}
                </div>
              </div>
              {isPublicAdminListingStatus(listing.status) && !listing.deletedAt ? (
                <Button asChild variant="outline" size="sm">
                  <Link href={`/listings/${listing.id}`}>
                    View public page
                    <ExternalLink aria-hidden="true" />
                  </Link>
                </Button>
              ) : null}
            </div>
          </DialogHeader>

          {listing.deletedAt ? (
            <FormAlert
              variant="warning"
              title="Listing removed"
              message={`Removed ${formatDateTime(listing.deletedAt)}${
                listing.moderation.rejectionReason
                  ? ` · Reason: ${listing.moderation.rejectionReason}`
                  : ''
              }`}
            />
          ) : listing.status === 'rejected' ? (
            <FormAlert
              variant="warning"
              title="Listing rejected"
              message={
                listing.moderation.rejectionReason
                  ? `Reason: ${listing.moderation.rejectionReason}`
                  : 'No rejection reason was recorded.'
              }
            />
          ) : null}

          <div className="flex flex-wrap gap-2">
            {listing.images.length > 0 ? (
              listing.images.map((image, index) => (
                <ThumbnailImage
                  key={`${image}-${index}`}
                  src={image}
                  alt={`${listing.title} image ${index + 1}`}
                  className="size-20 rounded-xl"
                />
              ))
            ) : (
              <span className="flex size-20 items-center justify-center rounded-xl border border-border/70 bg-muted text-muted-foreground">
                <ImageOff className="size-5" aria-hidden="true" />
              </span>
            )}
          </div>

          <dl className="grid gap-2 sm:grid-cols-3">
            <div className="rounded-xl border border-border/70 bg-secondary/20 px-3 py-2.5">
              <dt className="text-[0.68rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                Price
              </dt>
              <dd className="mt-0.5 font-display text-xl font-semibold">
                {formatCurrency(listing.price, listing.currency)}
              </dd>
            </div>
            <div className="rounded-xl border border-border/70 bg-secondary/20 px-3 py-2.5">
              <dt className="text-[0.68rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                Condition
              </dt>
              <dd className="mt-0.5 text-sm font-semibold">
                {formatAdminCondition(listing.condition)}
              </dd>
            </div>
            <div className="rounded-xl border border-border/70 bg-secondary/20 px-3 py-2.5">
              <dt className="text-[0.68rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                Views
              </dt>
              <dd className="mt-0.5 font-display text-xl font-semibold">
                {listing.views.toLocaleString('en-US')}
              </dd>
            </div>
          </dl>

          <section aria-label="Description" className="grid gap-2">
            <h3 className="font-display text-lg font-semibold tracking-[-0.01em]">
              Description
            </h3>
            <p className="rounded-xl border border-border/70 bg-card px-3.5 py-3 text-sm leading-relaxed whitespace-pre-line text-foreground/90">
              {listing.description}
            </p>
          </section>

          <section aria-label="Seller" className="grid gap-2">
            <h3 className="font-display text-lg font-semibold tracking-[-0.01em]">Seller</h3>
            <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-secondary/20 px-3 py-3">
              <UserAvatar
                name={listing.seller.name}
                image={listing.seller.profileImage}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">
                  {listing.seller.businessName ?? listing.seller.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {listing.seller.name} · {listing.seller.email}
                </p>
              </div>
            </div>
          </section>

          <section aria-label="Moderation" className="grid gap-2">
            <h3 className="font-display text-lg font-semibold tracking-[-0.01em]">
              Moderation
            </h3>
            <dl className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl border border-border/70 bg-secondary/20 px-3 py-2.5">
                <dt className="text-[0.68rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                  Current status
                </dt>
                <dd className="mt-0.5 text-sm text-foreground">
                  {listing.deletedAt
                    ? 'Removed'
                    : ADMIN_LISTING_STATUS_LABELS[listing.status]}
                </dd>
              </div>
              <div className="rounded-xl border border-border/70 bg-secondary/20 px-3 py-2.5">
                <dt className="text-[0.68rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                  Last reviewed
                </dt>
                <dd className="mt-0.5 text-sm text-foreground">
                  {listing.moderation.reviewedAt
                    ? formatDateTime(listing.moderation.reviewedAt)
                    : 'Not reviewed yet'}
                </dd>
              </div>
              <div className="rounded-xl border border-border/70 bg-secondary/20 px-3 py-2.5">
                <dt className="text-[0.68rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                  Created
                </dt>
                <dd className="mt-0.5 text-sm text-foreground">
                  {formatDateTime(listing.createdAt)}
                </dd>
              </div>
              <div className="rounded-xl border border-border/70 bg-secondary/20 px-3 py-2.5">
                <dt className="text-[0.68rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                  Last updated
                </dt>
                <dd className="mt-0.5 text-sm text-foreground">
                  {formatDateTime(listing.updatedAt)}
                </dd>
              </div>
            </dl>
          </section>
        </>
      ) : null}
    </DialogContent>
  );
}

/** Read-only listing review dialog showing full content and moderation data. */
export function ListingDetailDialog({
  open,
  onOpenChange,
  listingId,
}: ListingDetailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && listingId.length > 0 ? (
        <ListingDetailDialogBody key={listingId} listingId={listingId} />
      ) : null}
    </Dialog>
  );
}
