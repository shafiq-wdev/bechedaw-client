import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { ThumbnailImage } from '@/components/shared/thumbnail-image';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils/format';
import type { OrderSummaryDto } from '@/types/order';
import { formatOrderReference } from '../presentation';
import { OrderStatusBadge, PaymentStatusBadge } from './order-badges';

interface OrderSummaryCardProps {
  order: OrderSummaryDto;
}

/** Compact order card used on the overview and small-screen order lists. */
export function OrderSummaryCard({ order }: OrderSummaryCardProps) {
  const sellerName = order.seller.businessName?.trim() || 'Marketplace seller';

  return (
    <article className="rounded-2xl border border-border/90 bg-card p-4 shadow-soft sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <ThumbnailImage
          src={order.listing.image}
          alt={order.listing.title}
          className="size-16 rounded-xl"
        />

        <div className="grid min-w-0 flex-1 gap-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                {formatOrderReference(order.id)} · {formatDate(order.createdAt)}
              </p>
              <h3 className="mt-1 font-display text-lg leading-snug tracking-[-0.01em]">
                <Link
                  href={`/dashboard/user/orders/${order.id}`}
                  className="rounded-sm underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
                >
                  {order.listing.title}
                </Link>
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">Sold by {sellerName}</p>
            </div>
            <p className="font-display text-lg font-semibold tracking-[-0.015em] whitespace-nowrap">
              {formatCurrency(order.amount, order.currency)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
            <Button asChild variant="outline" size="sm">
              <Link href={`/dashboard/user/orders/${order.id}`}>
                View details
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </Button>
            {order.canReview ? (
              <span className="text-xs text-muted-foreground">Review available</span>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
