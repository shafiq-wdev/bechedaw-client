'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  CreditCard,
  MapPin,
  MessageSquareText,
  PackageCheck,
  ReceiptText,
  Truck,
  UserRound,
} from 'lucide-react';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ErrorState } from '@/components/shared/error-state';
import { FormAlert } from '@/components/shared/form-alert';
import { StarRating } from '@/components/shared/star-rating';
import { ThumbnailImage } from '@/components/shared/thumbnail-image';
import { UserAvatar } from '@/components/shared/user-avatar';
import { DashboardPageHeader } from '@/features/dashboard/components/dashboard-page-header';
import { formatListingCondition } from '@/features/listings/mappers';
import { OrderStatusBadge, PaymentStatusBadge } from '@/features/orders/components/order-badges';
import { isApiError } from '@/lib/api/client';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils/format';
import type { OrderDetailDto, PaymentStatus } from '@/types/order';
import { useSellerOrder } from '../hooks';
import { formatSellerOrderReference } from '../presentation';
import { OrderDetailSkeleton } from '@/features/orders/components/order-detail-skeleton';
import { DeliverSaleDialog } from './deliver-sale-dialog';
import { ShipOrderDialog } from './ship-order-dialog';

const PAYMENT_RECORD_LABELS: Record<PaymentStatus, string> = {
  pending: 'Pending',
  paid: 'Paid',
  failed: 'Failed',
  refunded: 'Refunded',
};

const PAYMENT_RECORD_VARIANTS: Record<PaymentStatus, NonNullable<BadgeProps['variant']>> = {
  pending: 'warning',
  paid: 'success',
  failed: 'outline',
  refunded: 'muted',
};

interface TimelineEntry {
  readonly label: string;
  readonly timestamp: string;
  readonly description: string;
}

function buildSaleTimeline(order: OrderDetailDto): readonly TimelineEntry[] {
  const { timeline } = order;
  const entries: TimelineEntry[] = [
    {
      label: 'Order placed',
      timestamp: timeline.createdAt,
      description: 'The buyer placed this order and reserved the listing.',
    },
  ];
  if (timeline.confirmedAt) {
    entries.push({
      label: 'Payment confirmed',
      timestamp: timeline.confirmedAt,
      description: 'The order was paid and became ready for you to fulfil.',
    });
  }
  if (timeline.shippedAt) {
    entries.push({
      label: 'Shipped',
      timestamp: timeline.shippedAt,
      description: 'You marked the order as handed over for delivery.',
    });
  }
  if (timeline.deliveredAt) {
    entries.push({
      label: 'Delivered',
      timestamp: timeline.deliveredAt,
      description: 'The order was marked as delivered.',
    });
  }
  if (timeline.cancelledAt) {
    entries.push({
      label: 'Cancelled',
      timestamp: timeline.cancelledAt,
      description: 'This order was cancelled.',
    });
  }
  if (timeline.refundedAt) {
    entries.push({
      label: 'Refunded',
      timestamp: timeline.refundedAt,
      description: 'The payment for this order was refunded.',
    });
  }
  return entries;
}

function getNoActionMessage(order: OrderDetailDto): string {
  if (order.status === 'pending') {
    return 'Waiting for the buyer to complete payment. You can ship once the order is confirmed and paid.';
  }
  if (order.status === 'confirmed') {
    return 'This order is confirmed but payment has not been marked as paid yet. Shipping unlocks once payment is confirmed.';
  }
  if (order.status === 'shipped') {
    return `Marked as shipped${
      order.timeline.shippedAt ? ` on ${formatDate(order.timeline.shippedAt)}` : ''
    }. You can mark it as delivered once the buyer receives the item.`;
  }
  if (order.status === 'delivered') {
    return 'This order was delivered. No further action is needed.';
  }
  if (order.status === 'cancelled') {
    return 'This order was cancelled. No further action is needed.';
  }
  if (order.status === 'refunded') {
    return 'This order was refunded. No further action is needed.';
  }
  return 'There are no actions available for this sale right now.';
}

interface SellerSaleDetailViewProps {
  readonly orderId: string;
}

/** Seller sale detail with buyer contact, address, timeline and ship action (ORD-09). */
export function SellerSaleDetailView({ orderId }: SellerSaleDetailViewProps) {
  const saleQuery = useSellerOrder(orderId);
  const [shipOpen, setShipOpen] = useState(false);
  const [deliverOpen, setDeliverOpen] = useState(false);

  if (saleQuery.isPending) {
    return <OrderDetailSkeleton />;
  }

  if (saleQuery.isError) {
    const notFound = isApiError(saleQuery.error) && saleQuery.error.status === 404;
    return (
      <ErrorState
        title={notFound ? 'Sale not found' : 'Sale could not be loaded'}
        description={
          notFound
            ? 'This sale does not exist or is not part of your seller account. Check your sales list for the right reference.'
            : 'We could not load this sale right now. Please try again in a moment.'
        }
        error={notFound ? undefined : saleQuery.error}
        onRetry={notFound ? undefined : () => void saleQuery.refetch()}
        retryLabel="Reload sale"
        homeHref="/dashboard/seller/sales"
        homeLabel="Back to sales"
        className="mx-auto w-full max-w-xl"
      />
    );
  }

  const order = saleQuery.data;
  const snapshot = order.listingSnapshot;
  const itemTitle = snapshot?.title ?? order.listing.title;
  const itemImage = snapshot?.image ?? order.listing.image;
  const itemPrice = snapshot?.price ?? order.amount;
  const buyerName = order.buyer.name.trim() || 'Buyer';
  const timelineEntries = buildSaleTimeline(order);

  return (
    <div className="grid gap-6">
      <div className="grid gap-3">
        <Link
          href="/dashboard/seller/sales"
          className="inline-flex w-fit items-center gap-2 rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All sales
        </Link>
        <DashboardPageHeader
          eyebrow={`Sale ${formatSellerOrderReference(order.id)}`}
          title={itemTitle}
          description={`Placed on ${formatDate(order.createdAt)} by ${buyerName}.`}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <OrderStatusBadge status={order.status} />
              <PaymentStatusBadge status={order.paymentStatus} />
            </div>
          }
        />
      </div>

      {order.status === 'cancelled' ? (
        <FormAlert variant="warning" title="This order was cancelled">
          {order.cancellationReason?.trim()
            ? `Reason: ${order.cancellationReason.trim()}`
            : 'No cancellation reason was recorded.'}
        </FormAlert>
      ) : null}

      {order.status === 'refunded' ? (
        <FormAlert variant="info" title="This order was refunded">
          {order.refundReason?.trim()
            ? `Reason: ${order.refundReason.trim()}`
            : 'The payment for this order has been refunded.'}
        </FormAlert>
      ) : null}

      {saleQuery.isError ? (
        <FormAlert variant="warning" title="This sale could not be refreshed">
          Showing the last loaded details. Refresh the page or try again in a moment.
        </FormAlert>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="grid gap-6">
          <Card className="gap-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ReceiptText className="size-4 text-primary" aria-hidden="true" />
                Item details
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <ThumbnailImage
                  src={itemImage}
                  alt={itemTitle}
                  className="size-24 rounded-2xl"
                  sizes="96px"
                />
                <div className="grid min-w-0 flex-1 gap-2">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h2 className="font-display text-xl leading-snug font-semibold tracking-[-0.015em]">
                      <Link
                        href={`/listings/${order.listing.id}`}
                        className="underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        {itemTitle}
                      </Link>
                    </h2>
                    <p className="font-display text-xl font-semibold whitespace-nowrap">
                      {formatCurrency(itemPrice, order.currency)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {snapshot ? (
                      <>
                        <Badge variant="accent">{formatListingCondition(snapshot.condition)}</Badge>
                        {snapshot.categoryName ? (
                          <Badge variant="outline">{snapshot.categoryName}</Badge>
                        ) : null}
                      </>
                    ) : null}
                  </div>
                  <p className="break-all font-mono text-xs text-muted-foreground">
                    Order ID: {order.id}
                  </p>
                  {snapshot ? (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Item details reflect the snapshot saved when the order was placed.
                    </p>
                  ) : (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      A purchase snapshot was not saved for this order, so current listing details
                      are shown where available.
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="gap-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="size-4 text-primary" aria-hidden="true" />
                Shipping address
              </CardTitle>
            </CardHeader>
            <CardContent>
              <address className="grid gap-1 text-sm leading-relaxed text-foreground/90 not-italic">
                <p className="font-semibold">{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.phone}</p>
                <p>{order.shippingAddress.line1}</p>
                <p>
                  {[
                    order.shippingAddress.area,
                    order.shippingAddress.city,
                    order.shippingAddress.postalCode,
                  ]
                    .filter((part) => typeof part === 'string' && part.trim().length > 0)
                    .join(', ')}
                </p>
                {order.shippingAddress.notes ? (
                  <p className="mt-2 rounded-xl border border-border/80 bg-secondary/40 px-3.5 py-2.5 text-xs text-muted-foreground">
                    Delivery notes: {order.shippingAddress.notes}
                  </p>
                ) : null}
              </address>
            </CardContent>
          </Card>

          <Card className="gap-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarClock className="size-4 text-primary" aria-hidden="true" />
                Order timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="grid gap-0">
                {timelineEntries.map((entry, index) => {
                  const isLast = index === timelineEntries.length - 1;
                  return (
                    <li key={entry.label} className="relative flex gap-3 pb-5 last:pb-0">
                      {!isLast ? (
                        <span
                          className="absolute top-3 bottom-0 left-[0.3125rem] w-px bg-border"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span
                        className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary"
                        aria-hidden="true"
                      />
                      <div className="grid gap-0.5">
                        <p className="text-sm font-semibold">{entry.label}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDateTime(entry.timestamp)}
                        </p>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {entry.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
              {timelineEntries.length === 1 && order.status !== 'delivered' ? (
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  Further updates will appear here as the order progresses.
                </p>
              ) : null}
            </CardContent>
          </Card>
        </div>

        <aside className="grid gap-6">
          <Card className="gap-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserRound className="size-4 text-primary" aria-hidden="true" />
                Buyer
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              <div className="flex items-center gap-3">
                <UserAvatar name={buyerName} image={order.buyer.profileImage} size="lg" />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{buyerName}</p>
                  <p className="text-xs text-muted-foreground">
                    {order.buyer.phone?.trim()
                      ? order.buyer.phone.trim()
                      : 'No phone number provided'}
                  </p>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Use the shipping address and contact details above to arrange delivery.
              </p>
            </CardContent>
          </Card>

          <Card className="gap-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="size-4 text-primary" aria-hidden="true" />
                Payment summary
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted-foreground">Order total</span>
                <span className="font-display text-2xl font-semibold tracking-[-0.02em]">
                  {formatCurrency(order.amount, order.currency)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3 text-sm">
                <span className="text-muted-foreground">Payment status</span>
                <PaymentStatusBadge status={order.paymentStatus} />
              </div>

              {order.payment ? (
                <dl className="grid gap-2 border-t border-border/70 pt-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Payment record</dt>
                    <dd>
                      <Badge variant={PAYMENT_RECORD_VARIANTS[order.payment.status]}>
                        {PAYMENT_RECORD_LABELS[order.payment.status]}
                      </Badge>
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Method</dt>
                    <dd className="text-right font-medium">{order.payment.method}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-muted-foreground">Transaction</dt>
                    <dd className="max-w-44 truncate text-right font-mono text-xs">
                      <span title={order.payment.transactionId}>{order.payment.transactionId}</span>
                    </dd>
                  </div>
                  {order.payment.paidAt ? (
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-muted-foreground">Paid</dt>
                      <dd className="text-right font-medium">{formatDate(order.payment.paidAt)}</dd>
                    </div>
                  ) : null}
                  {order.payment.refundedAt ? (
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-muted-foreground">Refunded</dt>
                      <dd className="text-right font-medium">
                        {formatDate(order.payment.refundedAt)}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              ) : (
                <p className="border-t border-border/70 pt-3 text-xs leading-relaxed text-muted-foreground">
                  No payment record has been created for this order yet.
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="gap-4">
            <CardHeader>
              <CardTitle>Sale actions</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              {order.canShip ? (
                <>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Payment is confirmed. Mark the order as shipped once you have handed the item to
                    the delivery service.
                  </p>
                  <Button type="button" onClick={() => setShipOpen(true)} className="w-full">
                    <Truck aria-hidden="true" />
                    Mark as shipped
                  </Button>
                </>
              ) : order.canDeliver ? (
                <>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    This order has been shipped. Mark it as delivered once the buyer has received
                    the item.
                  </p>
                  <Button type="button" onClick={() => setDeliverOpen(true)} className="w-full">
                    <PackageCheck aria-hidden="true" />
                    Mark as delivered
                  </Button>
                </>
              ) : (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {getNoActionMessage(order)}
                </p>
              )}
            </CardContent>
          </Card>

          {order.review ? (
            <Card className="gap-4">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquareText className="size-4 text-primary" aria-hidden="true" />
                  Buyer review
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-2.5">
                <StarRating rating={order.review.rating} showValue size="md" />
                {order.review.comment ? (
                  <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                    {order.review.comment}
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground italic">
                    Rated without a written comment.
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Submitted {formatDate(order.review.createdAt)}
                </p>
              </CardContent>
            </Card>
          ) : null}
        </aside>
      </div>

      <ShipOrderDialog
        open={shipOpen}
        onOpenChange={setShipOpen}
        orderId={order.id}
        listingTitle={itemTitle}
      />
      <DeliverSaleDialog
        open={deliverOpen}
        onOpenChange={setDeliverOpen}
        orderId={order.id}
        listingTitle={itemTitle}
      />
    </div>
  );
}
