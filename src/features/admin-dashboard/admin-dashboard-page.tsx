import { Suspense } from 'react';
import { Sidebar } from '@/components/ui/sidebar';
import { ProfileDropdown } from '@/components/ui/profile-dropdown';
import { LoadingSkeleton } from '@/components/ui/loading-skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { DataTable } from '@/components/ui/data-table';
import { useDashboard } from '@/features/dashboard/hooks';
import { ADMIN_ORDER_STATUS_LABELS } from '@/features/admin-dashboard/presentation';
import { Skeleton } from '@/components/ui/skeleton';

interface AdminDashboardData {
  totalUsers: number;
  totalSellers: number;
  totalListings: number;
  totalOrders: number;
  totalRevenue: number;
  listingStatusDist: Record<string, number>;
  monthlyListings: Array<{ month: string; count: number }>;
  monthlyOrders: Array<{ month: string; count: number }>;
  monthlyRevenue: Array<{ month: string; revenue: number }>;
  pendingSellerCount: number;
  approvedSellerCount: number;
  rejectedSellerCount: number;
  popularCategories: Array<{ name: string; count: number }>;
  pageLabel: string;
}

export function AdminDashboardPage() {
  const { data, isLoading, isError } = useDashboard('admin');
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-background">
      <Sidebar area="admin" onLogout={() => {}} />

      <main className="ml-64 min-h-screen">
        {/* Header */}
        <header className="border-b border-border bg-header/50 sticky top-0 z-10 backdrop-blur-sm">
          <div className="max-w-[1400px] mx-auto px-4 py-3 flex items-center gap-4">
            <h1 className="text-xl font-semibold text-foreground">
              {data?.pageLabel || 'Overview'}
            </h1>

            <ProfileDropdown
              userName: {data?.userName || 'Admin'}
              userRole: {data?.userRole || 'admin'}
              onSettingClick: {() => {}}
              onLogoutClick: {() => {}}
            />
          </div>
        </header>

        <main className="max-w-[1400px] mx-auto p-4">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card title="Total Users">
              {data?.totalUsers !== undefined ? (
                <p className="text-2xl font-bold text-foreground">
                  {data.totalUsers}
                </p>
              ) : (
                <Skeleton height={2} />
              )}
            </Card>

            <Card title="Total Sellers">
              {data?.totalSellers !== undefined ? (
                <p className="text-2xl font-bold text-foreground">
                  {data.totalSellers}
                </p>
              ) : (
                <Skeleton height={2} />
              )}
            </Card>

            <Card title="Total Listings">
              {data?.totalListings !== undefined ? (
                <p className="text-2xl font-bold text-foreground">
                  {data.totalListings}
                </p>
              ) : (
                <Skeleton height={2} />
              )}
            </Card>

            <Card title="Total Orders">
              {data?.totalOrders !== undefined ? (
                <p className="text-2xl font-bold text-foreground">
                  {data.totalOrders}
                </p>
              ) : (
                <Skeleton height={2} />
              )}
            </Card>
          </div>

          {/* Revenue Card */}
          <Card title="Total Revenue">
            {data?.totalRevenue !== undefined ? (
              <p className="text-2xl font-bold text-foreground">
                ${data.totalRevenue.toFixed(2)}
              </p>
            ) : (
              <Skeleton height={2} />
            )}
          </Card>

          {/* Listing Status Distribution */}
          <Card title="Listing Status Distribution">
            {isLoading ? (
              <Skeleton height={12} />
            ) : data?.listingStatusDist && Object.keys(data.listingStatusDist).length > 0 ? (
              <div className="space-y-2">
                {Object.entries(data.listingStatusDist).map(
                  ([status, count], index) => (
                    <div key={index} className="flex items-center gap-3">
                      <span
                        className={`w-2 h-2 rounded-full bg-${
                          status === 'sold' ? 'success' : status === 'active' ? 'primary' : status === 'pending' ? 'warning' : 'outline'}
                        `}
                        aria-hidden="true"
                      />
                      <span className="text-sm text-muted-foreground">
                        {status}: {count}
                      </span>
                    </div>
                  ),
                )}
              </div>
            ) : (
              <Skeleton height={12} />
            )}
          </Card>

          {/* Monthly Listings Trend */}
          <Card title="Monthly Listings">
            {isLoading ? (
              <Skeleton height={80} />
            ) : data?.monthlyListings && data.monthlyListings.length > 0 ? (
              <div className="space-y-2">
                {data.monthlyListings.map((month, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <span className="text-xs text-muted-foreground">
                      {month.month}
                    </span>
                    <span className="text-right">
                      {month.count}
                    </span>
                  </div>
                ))
              </div>
            ) : (
              <Skeleton height={80} />
            )}
          </Card>

          {/* Monthly Orders Trend */}
          <Card title="Monthly Orders">
            {isLoading ? (
              <Skeleton height={80} />
            ) : data?.monthlyOrders && data.monthlyOrders.length > 0 ? (
              <div className="space-y-2">
                {data.monthlyOrders.map((month, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <span className="text-xs text-muted-foreground">
                      {month.month}
                    </span>
                    <span className="text-right">
                      {month.count}
                    </span>
                  </div>
                ))
              </div>
            ) : (
              <Skeleton height={80} />
            )}
          </Card>

          {/* Monthly Revenue Trend */}
          <Card title="Monthly Revenue">
            {isLoading ? (
              <Skeleton height={80} />
            ) : data?.monthlyRevenue && data.monthlyRevenue.length > 0 ? (
              <div className="space-y-2">
                {data.monthlyRevenue.map((month, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <span className="text-xs text-muted-foreground">
                      {month.month}
                    </span>
                    <span className="text-right">
                      ${month.revenue.toFixed(2)}
                    </span>
                  </div>
                ))
              </div>
            ) : (
              <Skeleton height={80} />
            )}
          </Card>

          {/* Seller Status */}
          <Card title="Seller Applications">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <p className="text-lg font-bold text-foreground">{data?.pendingSellerCount}</p>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">{data?.approvedSellerCount}</p>
                <p className="text-xs text-muted-foreground">Approved</p>
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">{data?.rejectedSellerCount}</p>
                <p className="text-xs text-muted-foreground">Rejected</p>
              </div>
            </div>
          </Card>

          {/* Popular Categories */}
          <Card title="Popular Categories">
            {isLoading ? (
              <Skeleton height={120} />
            ) : data?.popularCategories && data.popularCategories.length > 0 ? (
              <div className="space-y-2">
                {data.popularCategories.map((cat, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
                    <span className="flex-1 text-sm text-muted-foreground">
                      {cat.name}: {cat.count}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <Skeleton height={120} />
            )}
          </Card>
        </main>
      </main>
    </div>
  );
}