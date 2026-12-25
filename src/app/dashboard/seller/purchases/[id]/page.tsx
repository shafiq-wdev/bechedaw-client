import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { OrderDetailView } from '@/features/orders/components/order-detail-view';

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

interface PurchaseDetailPageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: 'Purchase Details',
  description: 'View purchase status, delivery details and available actions on Bechedaw.com.',
};

export default async function SellerPurchaseDetailPage({ params }: PurchaseDetailPageProps) {
  const { id } = await params;
  if (!OBJECT_ID_PATTERN.test(id)) {
    notFound();
  }
  return (
    <OrderDetailView
      orderId={id}
      ordersBasePath="/dashboard/seller/purchases"
      homeLabel="Back to purchases"
    />
  );
}

export const dynamic = 'force-dynamic';
