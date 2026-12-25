'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { OrderStatusBadge, PaymentStatusBadge } from '@/features/orders/components/order-badges';
import { formatCurrency, formatDate } from '@/lib/utils/format';
import { ThumbnailImage } from '@/components/shared/thumbnail-image';
import { useBuyerOrder } from '@/features/orders/hooks';
import { createOrder, cancelOrder } from '@/features/orders/api';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { DashboardPageHeader } from '@/features/dashboard/components/dashboard-page-header';

interface OrderDetailPageProps {
  readonly orderId: string;
}

export function OrderDetailPage({ orderId }: OrderDetailPageProps) {
  const router = useRouter();
  const { data: order, isPending, isError, error } = useBuyerOrder(orderId);

  const handleCancel = async (reason: string | null) => {
    const actualReason = reason ?? undefined;
    try {
      const updated = await cancelOrder(orderId, actualReason);
      window.alert('Order cancelled successfully');
      router.push('/dashboard/user/orders/' + updated.id);
    } catch (err) {
      window.alert('Could not cancel the order. Please try again.');
    }
  };

  if (isPending) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardPageHeader
          eyebrow="Order details"
          title={`Order ${orderId}`}
          description="Loading order details..."
        />
        <main className="max-w-3xl mx-auto py-6">
          <Card className="p-8">
            <p className="text-muted-foreground">Loading order details...</p>
          </Card>
        </main>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardPageHeader
          eyebrow="Order details"
          title={`Order ${orderId}`}
          description="Failed to load order details."
        />
        <main className="max-w-3xl mx-auto py-6">
          <Card className="p-8">
            <h3 className="font-display font-medium text-destructive">Order could not be loaded</h3>
            <Button
              variant="outline"
              onClick={() => router.push('/dashboard/user/orders')}
            >
              Return to orders
            </Button>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardPageHeader
        eyebrow="Order details"
        title={`Order ${orderId}`}
        description="Order timeline and details"
      />

      <main className="max-w-3xl mx-auto py-6">
        <Card className="p-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-muted-foreground">Order ID</p>
              <p className="font-mono text-lg">{order.id}</p>
              <p className="text-sm font-semibold text-muted-foreground">Placed</p>
              <p className="font-medium">{formatDate(order.createdAt)}</p>
            </div>

            <div>
              <p className="text-sm font-semibold text-muted-foreground">Amount</p>
              <p className="font-display text-2xl font-semibold">
                {formatCurrency(order.amount, order.currency)}
              </p>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-border/70">
            <h3 className="font-display font-medium text-sm tracking-[-0.01em] text-muted-foreground">Payment status</h3>
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>

          <div className="mt-6 pt-6 border-t border-border/70">
            <h3 className="font-display font-medium text-sm tracking-[-0.01em] text-muted-foreground">Order status</h3>
            <OrderStatusBadge status={order.status} />
          </div>

          {order.listingSnapshot && (
            <div className="mt-8">
              <h3 className="font-display font-medium text-sm tracking-[-0.01em] text-muted-foreground">Item</h3>
              <ThumbnailImage
                src={order.listingSnapshot.image}
                alt={order.listingSnapshot.title}
                className="h-48 w-full rounded-xl object-cover mb-4"
              />
              <h4 className="font-display font-semibold">{order.listingSnapshot.title}</h4>
              <p className="text-sm text-muted-foreground">
                {order.listingSnapshot.condition} • {order.listingSnapshot.price}
              </p>
            </div>
          )}

          <div className="mt-8">
            <h3 className="font-display font-medium text-sm tracking-[-0.01em] text-muted-foreground">Shipping address</h3>
            <p className="mt-2 text-sm text-muted-foreground line-clamp-4">
              {order.shippingAddress.fullName}<br />
              {order.shippingAddress.line1}{order.shippingAddress.area && ', ' + order.shippingAddress.area}{order.shippingAddress.city}, {order.shippingAddress.postalCode}{order.shippingAddress.postalCode && ', '}<br />
              {order.shippingAddress.phone}
            </p>
          </div>

          {order.timeline && (
            <div className="mt-8">
              <h3 className="font-display font-medium text-sm tracking-[-0.01em] text-muted-foreground">Timeline</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Confirmed</p>
                  <p className="font-medium">{order.timeline.confirmedAt || 'Not confirmed'}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Shipped</p>
                  <p className="font-medium">{order.timeline.shippedAt || 'Not shipped'}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Delivered</p>
                  <p className="font-medium">{order.timeline.deliveredAt || 'Not delivered'}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Cancelled</p>
                  <p className="font-medium">{order.timeline.cancelledAt || 'Not cancelled'}</p>
                </div>
              </div>
            </div>
          )}

          {order.canCancel && (
            <div className="mt-8">
              <h3 className="font-display font-medium text-sm tracking-[-0.01em] text-muted-foreground">Actions</h3>
              <Button
                variant="outline"
                onClick={() => {
                  const reason = window.prompt('Enter cancellation reason (optional):');
                  handleCancel(reason);
                }}
              >
                Cancel order
              </Button>
            </div>
          )}

          {order.canPay && (
            <div className="mt-8">
              <h3 className="font-display font-medium text-sm tracking-[-0.01em] text-muted-foreground">Payment</h3>
              <Button variant="outline" onClick={() => router.push('/dashboard/user/checkout/' + order.id)}>
                Pay for order
              </Button>
            </div>
          )}

          <Button
            asChild
            onClick={() => router.push('/dashboard/user/orders')}
            className="mt-6 w-full justify-start"
          >
            <span aria-hidden="true">←</span>
            Back to orders
          </Button>
        </Card>
      </main>
    </div>
  );
}