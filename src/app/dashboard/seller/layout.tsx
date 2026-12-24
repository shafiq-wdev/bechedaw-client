import type { ReactNode } from 'react';
import { DashboardShell } from '@/features/dashboard/components/dashboard-shell';

export default function SellerDashboardLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <DashboardShell area="seller">{children}</DashboardShell>;
}

export const dynamic = 'force-dynamic';
