import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Sun, Moon, Settings, LogOut, Users, Folder, BarChart3, TrendingUp, Users as UsersIcon, Layout, Flag, Gift, Settings as SettingsIcon } from 'lucide-react';

interface SidebarNavItem {
  label: string;
  href: string;
  icon: keyof typeof lucideReact;
  exact?: boolean;
}

interface SidebarProps {
  area: 'user' | 'seller' | 'admin';
  onLogout: () => void;
}

export function Sidebar({ area, onLogout }: SidebarProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems: SidebarNavItem[] = {
    user: [
      { label: 'Overview', href: '/dashboard/user', icon: Layout },
      { label: 'My Orders', href: '/dashboard/user/orders', icon: BarChart3 },
      { label: 'My Reviews', href: '/dashboard/user/reviews', icon: UsersIcon },
      { label: 'Become a Seller', href: '/dashboard/user/become-seller', icon: Folder },
      { label: 'Profile Settings', href: '/dashboard/user/profile', icon: Settings },
    ],
    seller: [
      { label: 'Overview', href: '/dashboard/seller', icon: Layout },
      { label: 'My Listings', href: '/dashboard/seller/listings', icon: Folder },
      { label: 'My Sales', href: '/dashboard/seller/sales', icon: TrendingUp },
      { label: 'My Purchases', href: '/dashboard/seller/purchases', icon: UsersIcon },
      { label: 'Profile Settings', href: '/dashboard/seller/profile', icon: Settings },
      { label: 'Browse Listings', href: '/listings', icon: Flag },
    ],
    admin: [
      { label: 'Overview', href: '/dashboard/admin', icon: Layout },
      { label: 'Users', href: '/dashboard/admin/users', icon: Users },
      { label: 'Sellers', href: '/dashboard/admin/sellers', icon: Users },
      { label: 'Listings', href: '/dashboard/admin/listings', icon: Folder },
      { label: 'Categories', href: '/dashboard/admin/categories', icon: Gift },
      { label: 'Browse Listings', href: '/listings', icon: Flag },
    ],
  };

  const items = navItems[area] || navItems.user;

  return (
    <aside
      className="fixed left-0 top-0 bottom-0 w-64 bg-background border-r border-border transition-colors duration-300 data-[state=collapsed]:w-16 data-[state=expanded]:w-64"
      aria-label="Main sidebar"
    >
      <div className="h-full p-4 flex flex-col">
        {/* Brand/Area Header */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-foreground">
            {area === 'user' ? 'Buyer Dashboard' : area === 'seller' ? 'Seller Dashboard' : 'Admin Dashboard'}
          </h2>
        </div>

        {/* Navigation */}
        <nav className="flex-1 flex flex-col gap-2">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className`
                flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2
                ${pathname === item.href 
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-accent/20 hover:text-foreground'
                }
              `
              onClick={() => setIsCollapsed(true)}
            >
              <item.icon className="w-4 h-4" />
              <span className="hidden data-[state=collapsed] invisible data-[state=expanded]">{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Bottom actions */}
        <div className="mt-6 pt-4 border-t border-border">
          <button
            onClick={onLogout}
            className`
              w-full justify-center rounded-md px-3 py-2 text-sm text-destructive
              hover:bg-destructive/10
            >
              Log Out
            </button>
        </div>
      </div>
    </aside>
  );
}