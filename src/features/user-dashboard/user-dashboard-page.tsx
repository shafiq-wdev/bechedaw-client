import { Suspense } from 'react';
import { Sidebar } from '@/components/ui/sidebar';
import { ProfileDropdown } from '@/components/ui/profile-dropdown';
import { LoadingSkeleton } from '@/components/ui/loading-skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { DataTable } from '@/components/ui/data-table';
import { useDashboard } from '@/features/dashboard/hooks';
import { formatOrderStatus } from '@/features/orders/presentation';
import { Skeleton } from '@/components/ui/skeleton';

interface UserDashboardData {
  totalOrders: number;
  totalSpent: number;
  monthlySpending: Array<{ month: string; amount: number }>;
  orderStatusDist: Record<string, number>;
  recentOrders: Array<{
    id: string;
    status: string;
    paymentStatus: string;
    amount: number;
    createdAt: Date;
    listingTitle: string;
  }>;
}

export function UserDashboardPage() {
  const { data, isLoading, isError } = useDashboard('user');
  const pathname = usePathname();
  const { userName, userRole } = useDashboard();

  // Handle page change
  useEffect(() => {
    // Reset data when navigating between dashboard sections
    // This is handled by the hook
  }, [pathname]);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar area="user" onLogout={() => {}} />

      <main className="ml-64 min-h-screen">
        {/* Header */}
        <header className="border-b border-border bg-header/50 sticky top-0 z-10 backdrop-blur-sm">
          <div className="max-w-[1400px] mx-auto px-4 py-3 flex items-center gap-4">
            <h1 className="text-xl font-semibold text-foreground">
              {data?.pageLabel || 'Overview'}
            </h1>

            <ProfileDropdown
              userName={userName || 'User'}
              userRole={userRole || 'user'}
              onSettingClick={() => {
                // Navigate to profile settings
                // window.location.href = '/dashboard/user/profile';
              }}
              onLogoutClick={() => {}}
            />
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-[1400px] mx-auto p-4">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card title="Total Orders">
              {data?.totalOrders !== undefined ? (
                <p className="text-2xl font-bold text-foreground">
                  {data.totalOrders}
                </p>
              ) : (
                <Skeleton height={2} />
              )}
            </Card>

            <Card title="Total Spent">
              {data?.totalSpent !== undefined ? (
                <p className="text-2xl font-bold text-foreground">
                  ${data.totalSpent.toFixed(2)}
                </p>
              ) : (
                <Skeleton height={2} />
              )}
            </Card>

            <Card title="Monthly Spending">
              {data?.monthlySpending && data.monthlySpending.length > 0 ? (
                <p className="text-sm text-muted-foreground">
                  {data.monthlySpending[0]?.amount > 0 ? (
                    `${data.monthlySpending[0].month}: ${data.monthlySpending[0].amount.toFixed(
                      2,
                    )}`
                  ) : '—'}
                </p>
              ) : (
                <Skeleton height={2} />
              )}
            </Card>

            <Card title="Recent Activity">
              {data?.recentOrders && data.recentOrders.length > 0 ? (
                <p className="text-sm text-muted-foreground">
                  {data.recentOrders[0]?.listingTitle
                    ? 'Recent order placed'
                    : 'No activity'}
                </p>
              ) : (
                <Skeleton height={2} />
              )}
            </Card>
          </div>

          {/* Order Status Distribution */}
          <Card title="Order Status Distribution">
            {isLoading ? (
              <Skeleton height={12} />
            ) : data?.orderStatusDist && Object.keys(data.orderStatusDist).length > 0 ? (
              <div className="space-y-2">
                {Object.entries(data.orderStatusDist).map(
                  ([status, count], index) => (
                    <div key={index} className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-{status === 'paid' ? 'success' : status === 'cancelled' ? 'destructive' : 'primary'}" />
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

          {/* Recent Orders */}
          <Card title="Recent Orders">
            {isLoading ? (
              <Skeleton height={200} />
            ) : data?.recentOrders && data.recentOrders.length > 0 ? (
              <DataTable<
                | {
                    id: string;
                    status: string;
                    paymentStatus: string;
                    amount: number;
                    createdAt: Date;
                    listingTitle: string;
                  }>
                data={data.recentOrders.map((o) => ({
                  id: o.id,
                  status: formatOrderStatus(o.status),
                  paymentStatus: o.paymentStatus,
                  amount: o.amount,
                  createdAt: o.createdAt,
                  listingTitle: o.listingTitle,
                }))}
                columns={[
                  { key: 'id', header: 'Order ID', className: 'min-w-[120px]' },
                  { key: 'status', header: 'Status', className: 'min-w-[100px]' },
                  { key: 'paymentStatus', header: 'Payment', className: 'min-w-[100px]' },
                  { key: 'amount', header: 'Amount', className: 'min-w-[80px] text-right' },
                  { key: 'listingTitle', header: 'Listing', className: '' },
                ]}
                onRowAction={(row) => (
                  <div className="flex items-center gap-2">
                    <a
                      href={`/orders/${row.id}`}
                      className="text-primary underline hover:underline-offset-2"
                    >
                      View Details
                    </a>
                  </div>
                )}
              </DataTable>
            ) : (
              <EmptyState
                title="No Orders Yet"
                description="Start by browsing listings or placing your first order"
                action={{
                  label: 'Browse Listings',
                  onClick: () => {
                    // window.location.href = '/listings';
                  },
                  variant: 'outline',
                }}
              />
            )}
          </Card>
        </main>
      </main>
    </div>
  );
}