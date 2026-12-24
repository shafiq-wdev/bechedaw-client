import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { OrderDetailView } from '@/features/orders/components/order-detail-view';

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: 'Order Details',
  description: 'View order status, delivery details and available actions on Bechedaw.com.',
};

export default async function UserOrderDetailPage({ params }: OrderDetailPageProps) {
  const { id } = await params;
  if (!OBJECT_ID_PATTERN.test(id)) {
    notFound();
  }
  return <OrderDetailView orderId={id} />;
}

export const dynamic = 'force-dynamic';
