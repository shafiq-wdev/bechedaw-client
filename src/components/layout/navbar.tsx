'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { Menu } from 'lucide-react';
import { BrandLogo } from '@/components/layout/brand-logo';
import { SearchForm } from '@/components/layout/search-form';
import { Button } from '@/components/ui/button';
import { publicNavItems, footerExploreLinks } from '@/config/navigation';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils/cn';

// Auth controls depend on browser-only public env validation and session
// hooks, so they are loaded after hydration and never evaluated during SSR.
const NavbarAccount = dynamic(
  () => import('@/components/layout/navbar-account').then((mod) => mod.NavbarAccount),
  {
    ssr: false,
    loading: () => (
      <span
        className="block size-9 animate-pulse rounded-full bg-muted motion-reduce:animate-none"
        aria-hidden="true"
      />
    ),
  },
);

function isActivePath(pathname: string, href: string): boolean {
  if (href === '/') {
    return pathname === '/';
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Responsive public navigation (NAV-01–NAV-07). */
export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/88 backdrop-blur-md supports-[backdrop-filter]:bg-background/80">
      <div className="page-container flex h-[4.5rem] items-center gap-3">
        <BrandLogo />

        <nav aria-label="Primary" className="ml-2 hidden items-center gap-0.5 lg:flex">
          {publicNavItems.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'rounded-full px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                  active
                    ? 'bg-secondary text-primary'
                    : 'text-foreground/75 hover:bg-secondary/60 hover:text-foreground',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden w-44 md:block lg:hidden xl:block xl:w-60">
            <SearchForm variant="compact" />
          </div>

          <NavbarAccount variant="desktop" />

          <Button
            type="button"
            variant="outline"
            size="icon"
            className="rounded-full bg-card/70 lg:hidden"
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="size-5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="right" className="w-[92%] max-w-sm gap-0 p-0">
          <SheetHeader className="border-b border-border px-5 py-4 pr-14">
            <BrandLogo onClick={closeMobile} />
            <SheetTitle className="sr-only">Navigation menu</SheetTitle>
            <SheetDescription className="sr-only">
              Search listings, browse pages and manage your account.
            </SheetDescription>
          </SheetHeader>

          <div className="grid flex-1 content-start gap-6 overflow-y-auto px-5 py-5">
            <SearchForm variant="panel" />

            <nav aria-label="Mobile" className="grid gap-1">
              {publicNavItems.map((item) => {
                const active = isActivePath(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMobile}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center justify-between rounded-xl px-3.5 py-3 text-base font-medium transition-colors',
                      active
                        ? 'bg-secondary text-primary'
                        : 'text-foreground/80 hover:bg-muted hover:text-foreground',
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-border pt-5">
              <NavbarAccount variant="mobile" onNavigate={closeMobile} />
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
