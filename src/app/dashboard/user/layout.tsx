import type { ReactNode } from 'react';
import { DashboardShell } from '@/features/dashboard/components/dashboard-shell';

export default function UserDashboardLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <DashboardShell area="user">{children}</DashboardShell>;
}

export const dynamic = 'force-dynamic';
