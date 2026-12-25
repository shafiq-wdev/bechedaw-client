import type { Metadata } from 'next';
import { SellerSalesView } from '@/features/seller-dashboard/components/sales-view';

export const metadata: Metadata = {
  title: 'My Sales',
  description: 'Track orders placed with your Bechedaw.com shop.',
};

export default function SellerSalesPage() {
  return <SellerSalesView />;
}

export const dynamic = 'force-dynamic';
