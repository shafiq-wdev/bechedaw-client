import { Suspense } from 'react';
import { Sidebar } from '@/components/ui/sidebar';
import { ProfileDropdown } from '@/components/ui/profile-dropdown';
import { LoadingSkeleton } from '@/components/ui/loading-skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { DataTable } from '@/components/ui/data-table';
import { useDashboard } from '@/features/dashboard/hooks';
import { SELLER_LISTING_STATUS_LABELS } from '@/features/seller-dashboard/presentation';
import { formatSellerOrderReference } from '@/features/seller-dashboard/presentation';
import { Skeleton } from '@/components/ui/skeleton';

interface SellerDashboardData {
  totalListings: number;
  activeListings: number;
  pendingListings: number;
  soldListings: number;
  totalOrders: number;
  totalRevenue: number;
  monthlyRevenue: Array<{ month: string; revenue: number }>;
  listingStatusDist: Record<string, number>;
  popularCategories: Array<{ name: string; count: number }>;
}

export function SellerDashboardPage() {
  const { data, isLoading, isError } = useDashboard('seller');
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-background">
      <Sidebar area="seller" onLogout={() => {}} />

      <main className="ml-64 min-h-screen">
        {/* Header */}
        <header className="border-b border-border bg-header/50 sticky top-0 z-10 backdrop-blur-sm">
          <div className="max-w-[1400px] mx-auto px-4 py-3 flex items-center gap-4">
            <h1 className="text-xl font-semibold text-foreground">
              {data?.pageLabel || 'Overview'}
            </h1>

            <ProfileDropdown
              userName: {data?.userName || 'Seller'}
              userRole: {data?.userRole || 'seller'}
              onSettingClick: {() => {}}
              onLogoutClick: {() => {}}
            />
          </div>
        </header>

        <main className="max-w-[1400px] mx-auto p-4">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card title="Total Listings">
              {data?.totalListings !== undefined ? (
                <p className="text-2xl font-bold text-foreground">
                  {data.totalListings}
                </p>
              ) : (
                <Skeleton height={2} />
              )}
            </Card>

            <Card title="Active Listings">
              {data?.activeListings !== undefined ? (
                <p className="text-2xl font-bold text-foreground">
                  {data.activeListings}
                </p>
              ) : (
                <Skeleton height={2} />
              )}
            </Card>

            <Card title="Total Revenue">
              {data?.totalRevenue !== undefined ? (
                <p className="text-2xl font-bold text-foreground">
                  ${data.totalRevenue.toFixed(2)}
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
                          status === 'sold' ? 'success' : status === 'pending' ? 'warning' : 'primary'}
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
                ))}
              </div>
            ) : (
              <Skeleton height={80} />
            )}
          </Card>

          {/* Recent Sales / Purchases */}
          <Card title="My Sales">
            {isLoading ? (
              <Skeleton height={180} />
            ) : data?.totalOrders > 0 ? (
              <div className="space-y-3">
                {/* Summary info */}
                <p className="text-sm text-muted-foreground">
                  Total sales: {data.totalOrders > 0 ? data.totalOrders.toString() : '0'}
                </p>
              </div>
            ) : (
              <EmptyState
                title="No Sales Yet"
                description="List your first item to start selling"
                action={{
                  label: 'Create First Listing',
                  onClick: () => {
                    // window.location.href = '/dashboard/seller/listings/create';
                  },
                  variant: 'primary',
                }}
              />
            )}
          </Card>
        </main>
      </main>
    </div>
  );
}