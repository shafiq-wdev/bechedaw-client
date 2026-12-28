'use client';

import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  Clock3,
  FolderTree,
  PackageSearch,
  Store,
  UsersRound,
} from 'lucide-react';
import { InlineError } from '@/components/shared/inline-error';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { DashboardPageHeader } from '@/features/dashboard/components/dashboard-page-header';
import {
  useAdminCategories,
  useAdminListings,
  useAdminSellers,
  useAdminUsers,
} from '../hooks';

interface MetricCardProps {
  readonly label: string;
  readonly icon: LucideIcon;
  readonly value: number | undefined;
  readonly caption: string;
  readonly loading: boolean;
}

function MetricCard({ label, icon: Icon, value, caption, loading }: MetricCardProps) {
  return (
    <Card className="gap-3 p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
          {label}
        </p>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      {loading ? (
        <>
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-3 w-4/5" />
        </>
      ) : (
        <>
          <p className="font-display text-3xl leading-none font-semibold tracking-[-0.02em]">
            {value !== undefined ? value.toLocaleString('en-US') : '—'}
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">{caption}</p>
        </>
      )}
    </Card>
  );
}

interface QuickLink {
  readonly href: string;
  readonly title: string;
  readonly description: string;
  readonly icon: LucideIcon;
}

const QUICK_LINKS: readonly QuickLink[] = [
  {
    href: '/dashboard/admin/users',
    title: 'Manage users',
    description:
      'Search buyer accounts, review order history, promote buyers to sellers and handle account bans.',
    icon: UsersRound,
  },
  {
    href: '/dashboard/admin/sellers',
    title: 'Manage sellers',
    description:
      'Review seller accounts, approve pending applicants, inspect storefronts and suspend sellers when needed.',
    icon: Store,
  },
  {
    href: '/dashboard/admin/listings',
    title: 'Manage listings',
    description:
      'Moderate pending submissions, feature standout items and remove listings that break marketplace rules.',
    icon: PackageSearch,
  },
  {
    href: '/dashboard/admin/categories',
    title: 'Manage categories',
    description:
      'Create, rename and organise categories, control which are visible and remove unused ones.',
    icon: FolderTree,
  },
];

/** Admin overview built from the live admin list endpoints. */
export function AdminOverview() {
  const usersQuery = useAdminUsers({ page: 1, limit: 1, sort: 'newest' });
  const sellersQuery = useAdminSellers({ page: 1, limit: 1, sort: 'newest' });
  const pendingSellersQuery = useAdminSellers({
    sellerStatus: 'pending',
    page: 1,
    limit: 1,
    sort: 'newest',
  });
  const listingsQuery = useAdminListings({ page: 1, limit: 1, sort: 'newest' });
  const pendingListingsQuery = useAdminListings({
    status: 'pending',
    page: 1,
    limit: 1,
    sort: 'newest',
  });
  const categoriesQuery = useAdminCategories();

  const totalUsers = usersQuery.data?.meta.total;
  const totalSellers = sellersQuery.data?.meta.total;
  const pendingSellers = pendingSellersQuery.data?.meta.total;
  const totalListings = listingsQuery.data?.meta.total;
  const pendingListings = pendingListingsQuery.data?.meta.total;
  const categories = categoriesQuery.data;
  const totalCategories = categories?.length;
  const activeCategories =
    categories !== undefined ? categories.filter((category) => category.isActive).length : undefined;

  const metricQueries = [
    usersQuery,
    sellersQuery,
    pendingSellersQuery,
    listingsQuery,
    pendingListingsQuery,
    categoriesQuery,
  ];
  const hasMetricError = metricQueries.some(
    (query) => query.isError && query.data === undefined,
  );

  const retryMetrics = () => {
    void usersQuery.refetch();
    void sellersQuery.refetch();
    void pendingSellersQuery.refetch();
    void listingsQuery.refetch();
    void pendingListingsQuery.refetch();
    void categoriesQuery.refetch();
  };

  return (
    <div className="grid gap-7">
      <DashboardPageHeader
        eyebrow="Administration"
        title="Admin overview"
        description="Keep the marketplace healthy by staying on top of accounts, seller approvals, listing moderation and category structure."
        actions={
          <Button asChild>
            <Link href="/dashboard/admin/listings">
              Moderate listings
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      {hasMetricError ? (
        <InlineError
          title="Some overview metrics could not be loaded"
          message="Retry to refresh the marketplace summary."
          onRetry={retryMetrics}
        />
      ) : null}

      <section aria-label="Marketplace summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          label="Total users"
          icon={UsersRound}
          loading={usersQuery.isPending}
          value={totalUsers}
          caption={
            totalUsers === undefined
              ? 'Buyer accounts could not be loaded right now.'
              : totalUsers === 0
                ? 'No buyer accounts yet.'
                : 'Buyer accounts registered on the marketplace.'
          }
        />
        <MetricCard
          label="Total sellers"
          icon={Store}
          loading={sellersQuery.isPending}
          value={totalSellers}
          caption={
            totalSellers === undefined
              ? 'Seller accounts could not be loaded right now.'
              : totalSellers === 0
                ? 'No seller accounts yet.'
                : 'Seller accounts across all approval states.'
          }
        />
        <MetricCard
          label="Pending sellers"
          icon={Clock3}
          loading={pendingSellersQuery.isPending}
          value={pendingSellers}
          caption={
            pendingSellers === undefined
              ? 'Pending sellers could not be loaded right now.'
              : pendingSellers === 0
                ? 'No seller applications waiting for review.'
                : 'Seller accounts waiting for approval.'
          }
        />
        <MetricCard
          label="Total listings"
          icon={PackageSearch}
          loading={listingsQuery.isPending}
          value={totalListings}
          caption={
            totalListings === undefined
              ? 'Listings could not be loaded right now.'
              : totalListings === 0
                ? 'No listings submitted yet.'
                : 'Listings in every moderation state, including removed.'
          }
        />
        <MetricCard
          label="Pending listings"
          icon={Clock3}
          loading={pendingListingsQuery.isPending}
          value={pendingListings}
          caption={
            pendingListings === undefined
              ? 'Pending listings could not be loaded right now.'
              : pendingListings === 0
                ? 'The moderation queue is clear.'
                : 'Submissions waiting for moderation.'
          }
        />
        <MetricCard
          label="Categories"
          icon={FolderTree}
          loading={categoriesQuery.isPending}
          value={totalCategories}
          caption={
            totalCategories === undefined
              ? 'Categories could not be loaded right now.'
              : totalCategories === 0
                ? 'No categories created yet.'
                : `${(activeCategories ?? 0).toLocaleString('en-US')} active · ${(
                    totalCategories - (activeCategories ?? 0)
                  ).toLocaleString('en-US')} inactive`
          }
        />
      </section>

      <section aria-labelledby="admin-management-heading" className="grid gap-4">
        <div className="grid gap-1">
          <h2
            id="admin-management-heading"
            className="font-display text-2xl leading-tight font-semibold tracking-[-0.015em]"
          >
            Management
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Jump straight to the area you need to review or update.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col gap-3 rounded-2xl border border-border/90 bg-card p-5 shadow-soft transition-colors hover:border-primary/35 hover:bg-secondary/30 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div className="grid gap-1">
                  <h3 className="font-display text-xl leading-tight font-semibold tracking-[-0.01em]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
                <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  Open section
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
