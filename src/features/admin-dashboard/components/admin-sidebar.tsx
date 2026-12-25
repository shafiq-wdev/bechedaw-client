'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth/auth-client';
import { toast } from 'sonner';

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const user = session?.user;
  const displayName = user?.name?.trim() || 'Admin';

  const isActive = (href: string) => {
    if (pathname === '/dashboard/admin') return href === '/dashboard/admin';
    return pathname.startsWith(href);
  };

  return (
    <aside className="sticky top-0 hidden h-dvh flex-col gap-6 border-r border-border/70 bg-card/70 px-4 py-5 lg:flex">
      <div className="px-2">
        <span className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">Admin</span>
      </div>

      <nav aria-label="Admin navigation" className="grid gap-1">
        {[
          { label: 'Overview', href: '/dashboard/admin', exact: true },
          { label: 'Users', href: '/dashboard/admin/users' },
          { label: 'Sellers', href: '/dashboard/admin/sellers' },
          { label: 'Listings', href: '/dashboard/admin/listings' },
          { label: 'Categories', href: '/dashboard/admin/categories' },
          { label: 'Orders', href: '/dashboard/admin/orders' },
          { label: 'Transactions', href: '/dashboard/admin/transactions' },
          { label: 'Reviews', href: '/dashboard/admin/reviews' },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => router.push(item.href)}
            aria-current={isActive(item.href) ? 'page' : undefined}
            className={cn(
              'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
              isActive(item.href)
                ? 'bg-primary text-primary-foreground shadow-soft'
                : 'text-foreground/75 hover:bg-secondary/70 hover:text-foreground'
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto grid gap-2 border-t border-border/70 pt-4">
        <Button
          type="button"
          variant="outline"
          className="w-full justify-start"
          onClick={() => router.push('/dashboard/admin')}
        >
          Dashboard overview
        </Button>
        <Button
          type="button"
          variant="destructive"
          className="w-full justify-start"
          onClick={() => {
            if (window.confirm('Are you sure you want to sign out?')) {
              router.push('/');
            }
          }}
        >
          Log out
        </Button>
      </div>
    </aside>
  );
}
