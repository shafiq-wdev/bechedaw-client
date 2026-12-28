export interface NavItem {
  readonly label: string;
  readonly href: string;
}

/** Primary navbar links (NAV-02). */
export const publicNavItems: readonly NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Browse Listings', href: '/listings' },
  { label: 'Categories', href: '/categories' },
  { label: 'Assistant', href: '/assistant' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

/** Footer explore links. */
export const footerExploreLinks: readonly NavItem[] = [
  { label: 'Browse Listings', href: '/listings' },
  { label: 'Categories', href: '/categories' },
  { label: 'Become a Seller', href: '/become-a-seller' },
];

/**
 * Footer company/account links.
 * A Terms link is intentionally omitted until `OQ-28` is resolved and a Terms
 * page exists (PAGE-16).
 */
export const footerCompanyLinks: readonly NavItem[] = [
  { label: 'About Us', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'Log in', href: '/login' },
  { label: 'Register', href: '/register' },
];

export interface AccountMenuItem extends NavItem {
  readonly icon: 'dashboard' | 'orders' | 'listings' | 'profile';
  readonly sellersOnly?: boolean;
}

/** Authenticated navbar dropdown items (NAV-05, NAV-06). */
export function getAccountMenuItems(role: string | null | undefined): readonly AccountMenuItem[] {
  if (role === 'admin') {
    return [{ label: 'Dashboard', href: '/dashboard/admin', icon: 'dashboard' }];
  }

  const isSeller = role === 'seller';
  return [
    {
      label: 'Dashboard',
      href: isSeller ? '/dashboard/seller' : '/dashboard/user',
      icon: 'dashboard',
    },
    {
      label: 'My Orders',
      href: isSeller ? '/dashboard/seller/purchases' : '/dashboard/user/orders',
      icon: 'orders',
    },
    {
      label: 'My Listings',
      href: '/dashboard/seller/listings',
      icon: 'listings',
      sellersOnly: true,
    },
    {
      label: 'Profile Settings',
      href: isSeller ? '/dashboard/seller/profile' : '/dashboard/user/profile',
      icon: 'profile',
    },
  ];
}
