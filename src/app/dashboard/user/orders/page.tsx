import type { Metadata } from 'next';
import { OrdersListView } from '@/features/dashboard/components/orders-list-view';

export const metadata: Metadata = {
  title: 'My Orders',
  description: 'View and manage your Bechedaw.com orders.',
};

export default function UserOrdersPage() {
  return <OrdersListView />;
}

export const dynamic = 'force-dynamic';
