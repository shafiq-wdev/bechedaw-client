import type { Metadata } from 'next';
import { DashboardPageHeader } from '@/features/dashboard/components/dashboard-page-header';
import { PaymentsHistory } from '@/features/payments/components/payments-history';

export const metadata: Metadata = {
  title: 'Payments',
  description: 'View your payment history on Bechedaw.com.',
};

export default function SellerPaymentsPage() {
  return (
    <div className="grid gap-6">
      <DashboardPageHeader
        title="Payments"
        description="Track payment transactions related to your orders and sales."
      />
      <PaymentsHistory title="Payment history" />
    </div>
  );
}

export const dynamic = 'force-dynamic';
