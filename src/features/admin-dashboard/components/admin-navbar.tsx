'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth/auth-client';
import { LogOut } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';

interface NavItem {
  readonly label: string;
  readonly href: string;
  readonly icon?: React.ComponentType;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Overview', href: '/dashboard/admin' },
  { label: 'Users', href: '/dashboard/admin/users' },
  { label: 'Sellers', href: '/dashboard/admin/sellers' },
  { label: 'Listings', href: '/dashboard/admin/listings' },
  { label: 'Categories', href: '/dashboard/admin/categories' },
  { label: 'Orders', href: '/dashboard/admin/orders' },
  { label: 'Transactions', href: '/dashboard/admin/transactions' },
  { label: 'Reviews', href: '/dashboard/admin/reviews' },
];

export function AdminNavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const displayName = user?.name?.trim() || 'Admin';

  const isActive = (href: string) => pathname === href;

  // Render icons only when explicitly provided, otherwise just show labels
  const renderNavItems = () => (
    <div className="hidden sm:block flex items-center gap-2">
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            'rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
            isActive(item.href) ? 'bg-primary text-primary-foreground shadow-soft' : 'text-foreground/75 hover:bg-secondary/70 hover:text-foreground'
          )}
          onClick={() => router.push(item.href)}
        >
          {item.label}
        </Link>
      ))}
    </div>
  );

  return (
    <nav className="border-b border-border/70 bg-background/90 sticky top-0 z-30 background-background/90 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <span className="font-display font-medium text-foreground">Admin Dashboard</span>
        </div>
        {renderNavItems()}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`Open account menu for ${displayName}`}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card py-1 pr-2.5 pl-1 shadow-soft transition-colors hover:border-primary/30 hover:bg-secondary/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
            >
              <span className="size-4" aria-hidden="true">AD</span>
              <span className="hidden max-w-36 truncate text-sm font-semibold sm:block">
                {displayName}
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel className="flex flex-col gap-0.5 px-2.5 py-2">
              <span className="truncate text-sm font-semibold text-foreground">
                {displayName}
              </span>
              {session?.user?.email ? (
                <span className="truncate text-xs font-normal text-muted-foreground">
                  {session.user.email}
                </span>
              ) : null}
              <span className="mt-1 text-[0.68rem] font-semibold tracking-[0.12em] text-accent uppercase">
                {session?.user?.role ?? 'admin'}
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard/admin">
                Dashboard overview
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/dashboard/admin/users">
                Manage users
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/dashboard/admin/sellers">
                Manage sellers
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => router.push('/dashboard/admin')}>
              Refresh
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Button size="icon" variant="outline" className="w-full justify-start">
                <LogOut className="size-4 shrink-0 mr-2" aria-hidden="true" /> Log out
              </Button>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
}