export type DashboardArea = 'user' | 'seller' | 'admin';

export type DashboardNavIcon =
  'overview' | 'orders' | 'reviews' | 'seller' | 'profile' | 'marketplace';

export interface DashboardNavItem {
  readonly label: string;
  readonly href: string;
  readonly icon: DashboardNavIcon;
  /** Match only the exact path (used for overview links). */
  readonly exact?: boolean;
}

export const DASHBOARD_AREA_LABELS: Record<DashboardArea, string> = {
  user: 'Buyer dashboard',
  seller: 'Seller dashboard',
  admin: 'Admin dashboard',
};

export const DASHBOARD_AREA_ROLES: Record<DashboardArea, 'user' | 'seller' | 'admin'> = {
  user: 'user',
  seller: 'seller',
  admin: 'admin',
};

/**
 * Area-aware navigation. Seller and admin areas only expose routes that exist
 * in this milestone; their remaining tools are intentionally not linked yet.
 */
export const DASHBOARD_NAV: Record<DashboardArea, readonly DashboardNavItem[]> = {
  user: [
    { label: 'Overview', href: '/dashboard/user', icon: 'overview', exact: true },
    { label: 'My Orders', href: '/dashboard/user/orders', icon: 'orders' },
    { label: 'My Reviews', href: '/dashboard/user/reviews', icon: 'reviews' },
    { label: 'Become a Seller', href: '/dashboard/user/become-seller', icon: 'seller' },
    { label: 'Profile Settings', href: '/dashboard/user/profile', icon: 'profile' },
  ],
  seller: [
    { label: 'Overview', href: '/dashboard/seller', icon: 'overview', exact: true },
    { label: 'Browse Listings', href: '/listings', icon: 'marketplace' },
  ],
  admin: [
    { label: 'Overview', href: '/dashboard/admin', icon: 'overview', exact: true },
    { label: 'Browse Listings', href: '/listings', icon: 'marketplace' },
  ],
};

export function isDashboardNavActive(pathname: string, item: DashboardNavItem): boolean {
  if (item.exact) {
    return pathname === item.href;
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/** Short page label for the dashboard header/breadcrumb area. */
export function getDashboardPageLabel(area: DashboardArea, pathname: string): string {
  if (area === 'user') {
    if (pathname === '/dashboard/user') {
      return 'Overview';
    }
    if (pathname.startsWith('/dashboard/user/orders/')) {
      return 'Order details';
    }
  }

  const items = DASHBOARD_NAV[area];
  const match = items
    .filter((item) => isDashboardNavActive(pathname, item))
    .sort((left, right) => right.href.length - left.href.length)[0];

  return match?.label ?? DASHBOARD_AREA_LABELS[area];
}
