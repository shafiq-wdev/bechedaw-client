'use client';

import Link from 'next/link';
import { CreditCard, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { formatCurrency, formatDateTime } from '@/lib/utils/format';
import { useMyPayments } from '../hooks';

const STATUS_VARIANT: Record<string, 'warning' | 'success' | 'destructive' | 'muted'> = {
  pending: 'warning',
  paid: 'success',
  failed: 'destructive',
  refunded: 'muted',
};

export function PaymentsHistory({ title = 'Payment history' }: { title?: string }) {
  const query = useMyPayments();

  if (query.isPending) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Loading payments...</p>
        </CardContent>
      </Card>
    );
  }

  if (query.isError) {
    return (
      <ErrorState
        title="Could not load payments"
        description="We couldn't load your payment history right now."
        error={query.error}
        onRetry={() => void query.refetch()}
      />
    );
  }

  const payments = query.data ?? [];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <CardTitle>{title}</CardTitle>
        <Badge variant="outline">{payments.length} total</Badge>
      </CardHeader>
      <CardContent className="grid gap-3">
        {payments.length === 0 ? (
          <EmptyState
            icon={CreditCard}
            title="No payments yet"
            description="When you pay for an order, your transaction records will appear here."
          />
        ) : (
          payments.map((p) => (
            <div
              key={p._id}
              className="flex flex-col gap-3 rounded-xl border border-border/80 bg-secondary/20 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="grid gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold">{formatCurrency(p.amount, p.currency ?? 'BDT')}</p>
                  <Badge variant={STATUS_VARIANT[p.status] ?? 'muted'}>{p.status}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Transaction: <span className="font-medium text-foreground">{p.transactionId}</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Method: {p.method} {p.createdAt ? `· ${formatDateTime(p.createdAt)}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link href="/dashboard/user/orders">
                    Orders <ExternalLink aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
