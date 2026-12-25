import type { Metadata } from 'next';
import { AdminNavBar } from '@/features/admin-dashboard/components/admin-navbar';
import { AdminSidebar } from '@/features/admin-dashboard/components/admin-sidebar';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  description: 'Admin workspace on Bechedaw.com.',
};

export default function AdminDashboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <AdminNavBar />
      <div className="flex min-h-dvh">
        <AdminSidebar />
        <div className="flex-1 flex min-h-dvh flex-col overflow-hidden">
          <div className="flex min-h-16 items-center border-b border-border/70 bg-background/90 px-4">
            <h1 className="font-display text-xl font-semibold tracking-[-0.015em]">Admin Dashboard</h1>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <p className="text-muted-foreground">Admin dashboard sections will be implemented in subsequent phases.</p>
            <p className="mt-4">Use the navigation sidebar to navigate between different admin sections.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export const dynamic = 'force-dynamic';
