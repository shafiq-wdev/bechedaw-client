import type { Metadata } from 'next';
import { OrdersListView } from '@/features/dashboard/components/orders-list-view';

export const metadata: Metadata = {
  title: 'My Purchases',
  description: 'View orders you have placed on Bechedaw.com.',
};

export default function SellerPurchasesPage() {
  return (
    <OrdersListView
      ordersBasePath="/dashboard/seller/purchases"
      ordersLabel="My Purchases"
      ordersEyebrow="Purchases"
      ordersDescription="Items you have bought from sellers on Bechedaw.com, with payment and delivery status at a glance."
    />
  );
}

export const dynamic = 'force-dynamic';
