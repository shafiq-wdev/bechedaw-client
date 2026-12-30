import type { Metadata } from 'next';
import { PaymentResultView } from '@/features/payments/components/payment-result-view';

export const metadata: Metadata = {
  title: 'Payment result',
  description: 'Payment status for your Bechedaw.com order.',
};

export default function PaymentResultPage() {
  return (
    <main className="page-container section-y">
      <PaymentResultView />
    </main>
  );
}

export const dynamic = 'force-dynamic';
