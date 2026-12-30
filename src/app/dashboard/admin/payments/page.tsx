import type { Metadata } from 'next';
import { DashboardPageHeader } from '@/features/dashboard/components/dashboard-page-header';
import { PaymentsHistory } from '@/features/payments/components/payments-history';

export const metadata: Metadata = {
  title: 'Payments',
  description: 'View all payment transactions on Bechedaw.com.',
};

export default function AdminPaymentsPage() {
  return (
    <div className="grid gap-6">
      <DashboardPageHeader
        title="Payments"
        description="Monitor all marketplace payment transactions."
      />
      <PaymentsHistory title="All payments" />
    </div>
  );
}

export const dynamic = 'force-dynamic';
