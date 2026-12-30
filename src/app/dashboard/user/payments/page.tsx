import type { Metadata } from 'next';
import { DashboardPageHeader } from '@/features/dashboard/components/dashboard-page-header';
import { PaymentsHistory } from '@/features/payments/components/payments-history';

export const metadata: Metadata = {
  title: 'Payments',
  description: 'View your payment history on Bechedaw.com.',
};

export default function UserPaymentsPage() {
  return (
    <div className="grid gap-6">
      <DashboardPageHeader
        title="Payments"
        description="Track your online payment transactions and statuses."
      />
      <PaymentsHistory title="Your payments" />
    </div>
  );
}

export const dynamic = 'force-dynamic';
