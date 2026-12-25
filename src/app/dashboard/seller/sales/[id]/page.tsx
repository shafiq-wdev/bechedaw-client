import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SellerSaleDetailView } from '@/features/seller-dashboard/components/sale-detail-view';

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

interface SaleDetailPageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: 'Sale Details',
  description: 'View sale details and fulfil orders on Bechedaw.com.',
};

export default async function SellerSaleDetailPage({ params }: SaleDetailPageProps) {
  const { id } = await params;
  if (!OBJECT_ID_PATTERN.test(id)) {
    notFound();
  }
  return <SellerSaleDetailView orderId={id} />;
}

export const dynamic = 'force-dynamic';
