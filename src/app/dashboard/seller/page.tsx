import type { Metadata } from 'next';
import { RoleDashboardPlaceholder } from '@/features/dashboard/components/role-dashboard-placeholder';

export const metadata: Metadata = {
  title: 'Seller Dashboard',
  description: 'Seller workspace on Bechedaw.com.',
};

export default function SellerDashboardPage() {
  return <RoleDashboardPlaceholder area="seller" />;
}

export const dynamic = 'force-dynamic';
