'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  BookmarkCheck,
  CalendarDays,
  ChevronRight,
  Eye,
  Layers,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { FormAlert } from '@/components/shared/form-alert';
import { ErrorState } from '@/components/shared/error-state';
import { StarRating } from '@/components/shared/star-rating';
import { UserAvatar } from '@/components/shared/user-avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { pickSessionUser } from '@/features/auth/session';
import { CheckoutDialog } from '@/features/orders/components/checkout-dialog';
import { isApiError } from '@/lib/api/client';
import { authClient } from '@/lib/auth/auth-client';
import { formatCurrency, formatDate } from '@/lib/utils/format';
import type { ListingDetailDto, ListingStatus } from '@/types/listing';
import { useListingDetail } from '../hooks';
import { formatListingCondition } from '../mappers';
import { ListingDetailSkeleton } from './listing-detail-skeleton';
import { ListingGallery } from './listing-gallery';
import { ListingReviewsSection } from './listing-reviews-section';

const LISTING_STATUS_LABELS: Record<ListingStatus, string> = {
  pending: 'Pending review',
  approved: 'Approved',
  active: 'Active',
  rejected: 'Rejected',
  sold: 'Sold',
};

interface ListingDetailViewProps {
  readonly listingId: string;
}

function getPreviewNotice(
  listing: ListingDetailDto,
  isOwner: boolean,
  isAdmin: boolean,
): {
  readonly variant: 'info' | 'warning';
  readonly title: string;
  readonly message: string;
} | null {
  if (listing.status === undefined && !isOwner && !isAdmin) {
    return null;
  }

  if (listing.status === 'rejected') {
    return {
      variant: 'warning',
      title: 'This listing was not approved',
      message: `Reason: ${listing.rejectionReason?.trim() || 'No reason was provided.'} Only you and admins can see this preview.`,
    };
  }

  if (listing.status === 'pending') {
    return {
      variant: 'info',
      title: 'Preview: waiting for admin review',
      message:
        'This listing is not public yet. It will appear in the marketplace once an admin approves it.',
    };
  }

  if (listing.status === 'sold') {
    return {
      variant: 'info',
      title: 'Preview: this item is sold',
      message: 'This listing is no longer available for new orders.',
    };
  }

  if (isOwner) {
    return {
      variant: 'info',
      title: 'You are viewing your own listing',
      message:
        listing.status === 'approved' || listing.status === 'active'
          ? 'Your listing is approved and visible on the marketplace.'
          : `Current status: ${listing.status ? LISTING_STATUS_LABELS[listing.status] : 'Unknown'}.`,
    };
  }

  if (isAdmin) {
    return {
      variant: 'info',
      title: 'Admin preview',
      message: `You can see this listing as an admin. Current status: ${
        listing.status ? LISTING_STATUS_LABELS[listing.status] : 'Unknown'
      }.`,
    };
  }

  return null;
}

function getPurchaseRestriction(
  listing: ListingDetailDto,
  user: ReturnType<typeof pickSessionUser>,
  isOwner: boolean,
  isAdmin: boolean,
): string | null {
  if (listing.canBuy || user === null) {
    return null;
  }
  if (isOwner) {
    return 'This is your own listing. Buy Now is available to buyers.';
  }
  if (isAdmin) {
    return "Admin accounts can preview listings but can't place orders.";
  }
  if (user.isBanned) {
    return 'This account is suspended, so ordering is unavailable. Contact support if you think this is a mistake.';
  }
  if (user.role === 'seller' && user.sellerStatus !== 'approved') {
    return user.sellerStatus === 'rejected'
      ? 'Your seller account was not approved, so ordering is unavailable on this account.'
      : 'Your seller account is pending approval, so ordering will unlock once an admin approves it.';
  }
  if (listing.status === 'sold') {
    return 'This item has already been sold.';
  }
  if (
    listing.status !== undefined &&
    listing.status !== 'approved' &&
    listing.status !== 'active'
  ) {
    return "This listing isn't available to purchase right now.";
  }
  return "Buy Now isn't available for this listing right now.";
}

function BuyNowAction({
  listing,
  user,
  isOwner,
  isAdmin,
  onBuy,
}: {
  listing: ListingDetailDto;
  user: ReturnType<typeof pickSessionUser>;
  isOwner: boolean;
  isAdmin: boolean;
  onBuy: () => void;
}) {
  if (listing.canBuy) {
    return (
      <div className="grid gap-2.5">
        <Button type="button" size="lg" className="w-full" onClick={onBuy}>
          <ShoppingBag aria-hidden="true" />
          Buy Now
        </Button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Next you&apos;ll confirm a delivery address. Placing the order reserves the item while
          payment is pending.
        </p>
      </div>
    );
  }

  if (user === null) {
    const nextPath = `/listings/${listing.id}`;
    const encodedNext = encodeURIComponent(nextPath);
    return (
      <div className="grid gap-2.5">
        <Button asChild size="lg" className="w-full">
          <Link href={`/login?next=${encodedNext}`}>
            <ShoppingBag aria-hidden="true" />
            Log in to buy
          </Link>
        </Button>
        <Button asChild variant="outline" className="w-full">
          <Link href={`/register?next=${encodedNext}`}>Create a buyer account</Link>
        </Button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          An account is required to place an order. Sellers can also buy once approved.
        </p>
      </div>
    );
  }

  const restriction = getPurchaseRestriction(listing, user, isOwner, isAdmin);
  return (
    <div className="grid gap-2.5">
      <Button type="button" size="lg" className="w-full" disabled>
        <ShoppingBag aria-hidden="true" />
        Buy Now unavailable
      </Button>
      {restriction ? (
        <p className="text-xs leading-relaxed text-muted-foreground">{restriction}</p>
      ) : null}
    </div>
  );
}

/**
 * Public, viewer-aware listing detail module (BROWSE-10 / DETAIL). Fetches
 * fresh data after the BetterAuth session resolves so `canBuy`,
 * `isInWishlist` and owner/admin preview fields are accurate for the viewer.
 */
export function ListingDetailView({ listingId }: ListingDetailViewProps) {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const user = pickSessionUser(session?.user);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const viewerKey = user
    ? `${user.id}:${user.role ?? 'none'}:${user.sellerStatus ?? 'none'}:${user.isBanned ? 'banned' : 'active'}`
    : 'guest';

  const detailQuery = useListingDetail(listingId, {
    enabled: !sessionPending,
    authenticated: user !== null,
    viewerKey,
  });

  if (sessionPending) {
    return (
      <div className="page-container section-y">
        <ListingDetailSkeleton />
      </div>
    );
  }

  if (detailQuery.isPending) {
    return (
      <div className="page-container section-y">
        <ListingDetailSkeleton />
      </div>
    );
  }

  if (detailQuery.isError) {
    const notFound = isApiError(detailQuery.error) && detailQuery.error.status === 404;
    return (
      <div className="page-container section-y">
        <ErrorState
          className="mx-auto max-w-xl"
          title={notFound ? 'Listing not found' : 'Listing could not be loaded'}
          description={
            notFound
              ? 'This listing may have been sold, removed or is awaiting approval. Browse the marketplace to discover other finds.'
              : 'We could not load this listing right now. Please try again in a moment.'
          }
          error={notFound ? undefined : detailQuery.error}
          onRetry={notFound ? undefined : () => void detailQuery.refetch()}
          retryLabel="Reload listing"
          homeHref="/listings"
          homeLabel="Browse listings"
        />
      </div>
    );
  }

  const listing = detailQuery.data;
  const isOwner = user?.id === listing.seller.id;
  const isAdmin = user?.role === 'admin';
  const previewNotice = getPreviewNotice(listing, isOwner, isAdmin);
  const sellerName = listing.seller.businessName?.trim() || listing.seller.name;
  const sellerRating = listing.seller.sellerRating;
  const showReviews =
    listing.status === undefined ||
    listing.status === 'approved' ||
    listing.status === 'active' ||
    listing.status === 'sold';

  return (
    <div className="page-container section-y grid gap-8">
      {previewNotice ? (
        <FormAlert variant={previewNotice.variant} title={previewNotice.title}>
          {previewNotice.message}
        </FormAlert>
      ) : null}

      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          <li>
            <Link
              href="/"
              className="rounded-sm transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Home
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-3.5" />
          </li>
          <li>
            <Link
              href="/listings"
              className="rounded-sm transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Listings
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-3.5" />
          </li>
          <li className="min-w-0 truncate text-foreground" aria-current="page">
            {listing.category.name}
          </li>
        </ol>
      </nav>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="grid gap-6">
          <ListingGallery listing={listing} />

          <header className="grid gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">{formatListingCondition(listing.condition)}</Badge>
              <Badge variant="outline">{listing.category.name}</Badge>
              {listing.isFeatured ? <Badge variant="secondary">Featured</Badge> : null}
              {listing.status !== undefined ? (
                <Badge variant="muted">{LISTING_STATUS_LABELS[listing.status]}</Badge>
              ) : null}
            </div>
            <h1 className="font-display text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
              {listing.title}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4" aria-hidden="true" />
                {listing.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="size-4" aria-hidden="true" />
                {listing.views.toLocaleString('en-US')} {listing.views === 1 ? 'view' : 'views'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-4" aria-hidden="true" />
                Listed {formatDate(listing.createdAt)}
              </span>
            </div>
          </header>

          <section
            aria-labelledby="listing-description-heading"
            className="grid gap-3 rounded-2xl border border-border/90 bg-card p-5 shadow-soft sm:p-6"
          >
            <h2
              id="listing-description-heading"
              className="font-display text-2xl leading-tight font-semibold tracking-[-0.015em]"
            >
              Description
            </h2>
            <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/85 sm:text-base">
              {listing.description}
            </p>
          </section>
        </div>

        <aside className="grid gap-5 lg:sticky lg:top-24">
          <Card className="gap-5 p-5 shadow-soft sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">{formatListingCondition(listing.condition)}</Badge>
              <Badge variant="outline">{listing.category.name}</Badge>
            </div>

            <div>
              <p className="font-display text-4xl leading-none font-semibold tracking-[-0.03em]">
                {formatCurrency(listing.price, listing.currency)}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Listed {formatDate(listing.createdAt)} · {listing.location}
              </p>
            </div>

            {listing.isInWishlist ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-accent/25 bg-accent-soft/60 px-3.5 py-3 text-sm">
                <BookmarkCheck className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                <div className="grid gap-0.5">
                  <p className="font-semibold">Saved in your wishlist</p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Wishlist management is not available in this build yet.
                  </p>
                </div>
              </div>
            ) : null}

            <BuyNowAction
              listing={listing}
              user={user}
              isOwner={isOwner}
              isAdmin={isAdmin}
              onBuy={() => setCheckoutOpen(true)}
            />

            <div className="grid gap-4 border-t border-border/70 pt-5">
              <div className="flex items-start gap-3">
                <UserAvatar name={sellerName} image={listing.seller.profileImage} size="lg" />
                <div className="min-w-0 grid gap-1">
                  <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    Seller
                  </p>
                  <p className="truncate font-display text-xl leading-tight font-semibold tracking-[-0.01em]">
                    {sellerName}
                  </p>
                  {listing.seller.businessName &&
                  listing.seller.businessName !== listing.seller.name ? (
                    <p className="truncate text-xs text-muted-foreground">{listing.seller.name}</p>
                  ) : null}
                  {sellerRating.count > 0 ? (
                    <StarRating
                      rating={sellerRating.average}
                      count={sellerRating.count}
                      size="sm"
                      showValue
                      className="mt-0.5"
                    />
                  ) : (
                    <p className="text-xs text-muted-foreground">No seller ratings yet</p>
                  )}
                </div>
              </div>

              <dl className="grid gap-2.5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="inline-flex items-center gap-2 text-muted-foreground">
                    <MapPin className="size-4" aria-hidden="true" />
                    Location
                  </dt>
                  <dd className="text-right font-medium">
                    {listing.seller.location ?? listing.location}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="inline-flex items-center gap-2 text-muted-foreground">
                    <Layers className="size-4" aria-hidden="true" />
                    Condition
                  </dt>
                  <dd className="text-right font-medium">
                    {formatListingCondition(listing.condition)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="inline-flex items-center gap-2 text-muted-foreground">
                    <Eye className="size-4" aria-hidden="true" />
                    Views
                  </dt>
                  <dd className="text-right font-medium">
                    {listing.views.toLocaleString('en-US')}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex items-start gap-2 rounded-xl bg-secondary/60 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>
                Listings are reviewed before going live. Orders are placed through your Bechedaw
                account; online payment is not connected in this build yet.
              </span>
            </div>
          </Card>

          {listing.category.name ? (
            <div className="flex items-center gap-2 px-1 text-xs text-muted-foreground">
              <Store className="size-3.5" aria-hidden="true" />
              Browse more in{' '}
              <Link
                href={`/listings?category=${encodeURIComponent(listing.categoryId)}`}
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                {listing.category.name}
              </Link>
            </div>
          ) : null}
        </aside>
      </div>

      {showReviews ? <ListingReviewsSection listingId={listing.id} /> : null}

      {listing.canBuy && user !== null ? (
        <CheckoutDialog
          open={checkoutOpen}
          onOpenChange={setCheckoutOpen}
          listing={{
            id: listing.id,
            title: listing.title,
            price: listing.price,
            currency: listing.currency,
          }}
          buyerRole={user.role === 'seller' ? 'seller' : 'user'}
          buyerName={user.name}
          buyerPhone={user.phone}
        />
      ) : null}
    </div>
  );
}
