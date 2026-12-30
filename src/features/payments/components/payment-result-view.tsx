'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function PaymentResultView() {
  const params = useSearchParams();
  const status = (params.get('status') || '').toLowerCase();
  const orderId = params.get('orderId') || '';

  const isSuccess = status === 'success';
  const isCancel = status === 'cancel';

  const title = isSuccess ? 'Payment successful' : isCancel ? 'Payment cancelled' : 'Payment failed';
  const description = isSuccess
    ? 'Your payment was verified. The order is now confirmed and the seller will be notified.'
    : isCancel
      ? 'You cancelled the payment. Your order is still pending and you can try again.'
      : 'We could not confirm your payment. If money was deducted, it will be reconciled after verification. You can retry from the order page.';

  const Icon = isSuccess ? CheckCircle2 : isCancel ? Clock : XCircle;
  const iconClass = isSuccess ? 'text-success' : isCancel ? 'text-warning' : 'text-destructive';

  return (
    <div className="mx-auto max-w-2xl py-6">
      <Card>
        <CardHeader className="items-center text-center">
          <span className={`inline-flex size-14 items-center justify-center rounded-full bg-secondary ${iconClass}`}>
            <Icon className="size-7" aria-hidden="true" />
          </span>
          <CardTitle className="mt-2 text-2xl">{title}</CardTitle>
          <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
        </CardHeader>
        <CardContent className="flex flex-wrap justify-center gap-3">
          {orderId ? (
            <Button asChild>
              <Link href={`/dashboard/user/orders/${encodeURIComponent(orderId)}`}>View order</Link>
            </Button>
          ) : null}
          <Button asChild variant="outline">
            <Link href="/dashboard/user/payments">Payment history</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/listings">Continue browsing</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
