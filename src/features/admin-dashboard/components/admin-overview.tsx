import { Skeleton } from '@/components/ui/skeleton';
import type { ReactNode } from 'react';

interface AdminOverviewStats {
  totalUsers: number;
  totalSellers: number;
  totalSellersPending: number;
  totalSellersApproved: number;
  totalListings: number;
  totalListingsActive: number;
  totalListingsPending: number;
  totalListingsSold: number;
  totalOrders: number;
  totalRevenue: number;
}

export function AdminOverview() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <div className="rounded-2xl border border-border/80 bg-card p-6">
        <Skeleton className="h-6 w-24" />
        <p className="text-xs font-semibold tracking-[0.12em] text-accent uppercase">Total Users</p>
        <p className="mt-1 text-3xl font-display font-semibold tracking-[-0.01em]"></p>
      </div>
      <div className="rounded-2xl border border-border/80 bg-card p-6">
        <Skeleton className="h-6 w-16" />
        <p className="text-xs font-semibold tracking-[0.12em] text-accent uppercase">Total Sellers</p>
        <p className="mt-1 text-3xl font-display font-semibold tracking-[-0.01em]"></p>
      </div>
      <div className="rounded-2xl border border-border/80 bg-card p-6">
        <Skeleton className="h-6 w-88" />
        <p className="text-xs font-semibold tracking-[0.12em] text-accent uppercase">Total Listings</p>
        <p className="mt-1 text-3xl font-display font-semibold tracking-[-0.01em]"></p>
      </div>
      <div className="rounded-2xl border border-border/80 bg-card p-6">
        <Skeleton className="h-6 w-88" />
        <p className="text-xs font-semibold tracking-[0.12em] text-accent uppercase">Total Orders</p>
        <p className="mt-1 text-3xl font-display font-semibold tracking-[-0.01em]"></p>
      </div>
      <div className="rounded-2xl border border-border/80 bg-card p-6">
        <Skeleton className="h-6 w-44" />
        <p className="text-xs font-semibold tracking-[0.12em] text-accent uppercase">Total Revenue</p>
        <p className="mt-1 text-3xl font-display font-semibold tracking-[-0.01em]"></p>
      </div>
    </div>
  );
}