'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import {
  ChevronDown,
  CircleUserRound,
  Compass,
  FolderTree,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  ReceiptText,
  ShieldAlert,
  ShoppingBag,
  Store,
  Tag,
  UsersRound,
} from 'lucide-react';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/layout/brand-logo';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { pickSessionUser, type SessionUserView } from '@/features/auth/session';
import { SellerApprovalStatus } from '@/features/seller/components/seller-approval-status';
import { AUTH_CLEARED_EVENT } from '@/lib/api/client';
import { authClient } from '@/lib/auth/auth-client';
import { clearToken } from '@/lib/auth/token-store';
import { cn } from '@/lib/utils/cn';
import { getInitials } from '@/lib/utils/format';
import {
  DASHBOARD_AREA_LABELS,
  DASHBOARD_AREA_ROLES,
  DASHBOARD_NAV,
  getDashboardPageLabel,
  isDashboardNavActive,
  type DashboardArea,
  type DashboardNavIcon,
} from '../navigation';
import { DashboardAuthLoading } from './dashboard-loading';

const NAV_ICONS: Record<DashboardNavIcon, typeof LayoutDashboard> = {
  overview: LayoutDashboard,
  orders: Package,
  reviews: MessageSquareText,
  seller: Store,
  profile: CircleUserRound,
  marketplace: Compass,
  listings: Tag,
  sales: ReceiptText,
  purchases: ShoppingBag,
  users: UsersRound,
  sellers: Store,
  categories: FolderTree,
};

interface DashboardShellProps {
  readonly area: DashboardArea;
  readonly children: ReactNode;
}

function DashboardAvatar({ user, size = 'md' }: { user: SessionUserView; size?: 'md' | 'lg' }) {
  const dimension = size === 'lg' ? 'size-12 text-base' : 'size-9 text-xs';
  const pixels = size === 'lg' ? 48 : 36;
  const name = user.name ?? 'Account';

  if (user.image) {
    return (
      <Image
        src={user.image}
        alt=""
        width={pixels}
        height={pixels}
        unoptimized
        className={cn(
          'shrink-0 rounded-full border border-border/70 bg-muted object-cover',
          dimension,
        )}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full border border-border/60 bg-secondary font-semibold text-primary',
        dimension,
      )}
    >
      {getInitials(name)}
    </span>
  );
}

function DashboardNavLinks({
  area,
  pathname,
  onNavigate,
}: {
  readonly area: DashboardArea;
  readonly pathname: string;
  readonly onNavigate?: () => void;
}) {
  const items = DASHBOARD_NAV[area];

  return (
    <nav aria-label={`${DASHBOARD_AREA_LABELS[area]} navigation`} className="grid gap-1">
      {items.map((item) => {
        const Icon = NAV_ICONS[item.icon];
        const active = isDashboardNavActive(pathname, item);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
              active
                ? 'bg-primary text-primary-foreground shadow-soft'
                : 'text-foreground/75 hover:bg-secondary/70 hover:text-foreground',
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarFooter({ area }: { readonly area: DashboardArea }) {
  return (
    <div className="grid gap-2 border-t border-border/70 pt-4">
      <Link
        href="/"
        className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-foreground/70 transition-colors hover:bg-secondary/70 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <Home className="size-4" aria-hidden="true" />
        Back to marketplace
      </Link>
      <p className="px-3.5 text-xs leading-relaxed text-muted-foreground">
        {area === 'user'
          ? 'Track orders, share reviews and manage your buyer profile.'
          : area === 'seller'
            ? 'Manage listings, fulfil sales and keep an eye on your shop.'
            : 'Manage users, sellers, listings and categories across the marketplace.'}
      </p>
    </div>
  );
}

/**
 * Role-aware dashboard shell (DUI-01 to DUI-06). Guards the area against the
 * live BetterAuth session: guests are sent to login with a safe return path,
 * wrong-role accounts go to /unauthorized and pending sessions show a loader
 * instead of protected content.
 */
export function DashboardShell({ area, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = pickSessionUser(session?.user);
  const requiredRole = DASHBOARD_AREA_ROLES[area];
  const pageLabel = getDashboardPageLabel(area, pathname);

  useEffect(() => {
    const handleAuthCleared = () => {
      void refetch();
    };
    window.addEventListener(AUTH_CLEARED_EVENT, handleAuthCleared);
    return () => window.removeEventListener(AUTH_CLEARED_EVENT, handleAuthCleared);
  }, [refetch]);

  useEffect(() => {
    if (isPending) {
      return;
    }
    if (user === null) {
      const next = pathname.startsWith('/') ? pathname : '/';
      router.replace(`/login?next=${encodeURIComponent(next)}`);
      return;
    }
    if (user.role !== requiredRole) {
      router.replace('/unauthorized');
    }
  }, [isPending, user, requiredRole, pathname, router]);

  const handleSignOut = async () => {
    setMobileOpen(false);
    try {
      await authClient.signOut();
    } catch {
      // Local credentials are cleared even if the network request fails.
    }
    clearToken();
    toast.success('You have been signed out');
    router.push('/');
    router.refresh();
  };

  if (isPending || user === null) {
    return (
      <DashboardAuthLoading
        label={isPending ? 'Checking your sessionâ€¦' : 'Redirecting to loginâ€¦'}
      />
    );
  }

  if (user.role !== requiredRole) {
    return <DashboardAuthLoading label="Redirectingâ€¦" />;
  }

  if (user.isBanned) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background px-4 py-16">
        <div className="grid max-w-md gap-4 rounded-2xl border border-destructive/25 bg-card p-6 text-center shadow-soft">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <ShieldAlert className="size-6" aria-hidden="true" />
          </span>
          <div className="grid gap-1.5">
            <h1 className="font-display text-2xl font-semibold tracking-[-0.015em]">
              Account suspended
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              This account has been suspended, so dashboard features are unavailable. Please contact
              support if you believe this is a mistake.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Button type="button" variant="outline" onClick={() => void handleSignOut()}>
              <LogOut aria-hidden="true" />
              Log out
            </Button>
            <Button asChild>
              <Link href="/">Back to home</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (area === 'seller' && user.sellerStatus !== 'approved') {
    return <SellerApprovalStatus user={user} onSignOut={handleSignOut} />;
  }

  const displayName = user.name?.trim() || 'Your account';
  const email = user.email ?? '';

  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[18rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-6 border-r border-border/70 bg-card/70 px-4 py-5 lg:flex">
        <div className="px-2">
          <BrandLogo />
          <p className="mt-4 text-[0.68rem] font-semibold tracking-[0.16em] text-accent uppercase">
            {DASHBOARD_AREA_LABELS[area]}
          </p>
        </div>
        <div className="flex-1 overflow-y-auto">
          <DashboardNavLinks area={area} pathname={pathname} />
        </div>
        <SidebarFooter area={area} />
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-col">
        <header className="sticky top-0 z-30 border-b border-border/70 bg-background/90 backdrop-blur-md">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="rounded-full bg-card/70 lg:hidden"
              aria-label="Open dashboard navigation"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="size-5" aria-hidden="true" />
            </Button>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-muted-foreground">
                {DASHBOARD_AREA_LABELS[area]}
              </p>
              <p className="truncate text-sm font-semibold text-foreground">{pageLabel}</p>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label={`Open account menu for ${displayName}`}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-card py-1 pr-2.5 pl-1 shadow-soft transition-colors hover:border-primary/30 hover:bg-secondary/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
                >
                  <DashboardAvatar user={user} />
                  <span className="hidden max-w-36 truncate text-sm font-semibold sm:block">
                    {displayName}
                  </span>
                  <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel className="flex flex-col gap-0.5 px-2.5 py-2">
                  <span className="truncate text-sm font-semibold text-foreground">
                    {displayName}
                  </span>
                  {email ? (
                    <span className="truncate text-xs font-normal text-muted-foreground">
                      {email}
                    </span>
                  ) : null}
                  <span className="mt-1 text-[0.68rem] font-semibold tracking-[0.12em] text-accent uppercase">
                    {user.role ?? requiredRole}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {area === 'user' || area === 'seller' ? (
                  <DropdownMenuItem asChild>
                    <Link
                      href={
                        area === 'seller' ? '/dashboard/seller/profile' : '/dashboard/user/profile'
                      }
                    >
                      <CircleUserRound aria-hidden="true" />
                      {area === 'seller' ? 'Seller profile' : 'Profile settings'}
                    </Link>
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem asChild>
                  <Link href={area === 'user' ? '/dashboard/user' : `/dashboard/${area}`}>
                    <LayoutDashboard aria-hidden="true" />
                    Dashboard overview
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/listings">
                    <Tag aria-hidden="true" />
                    Browse listings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={(event) => {
                    event.preventDefault();
                    void handleSignOut();
                  }}
                  className="text-destructive focus:bg-destructive/8 focus:text-destructive [&_svg]:text-destructive"
                >
                  <LogOut aria-hidden="true" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main id="main-content" className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="gap-0 p-0">
          <SheetHeader className="border-b border-border/70 px-5 py-4 pr-14">
            <BrandLogo onClick={() => setMobileOpen(false)} />
            <SheetTitle className="sr-only">{DASHBOARD_AREA_LABELS[area]} navigation</SheetTitle>
            <SheetDescription className="sr-only">
              Navigate your dashboard and account.
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-5 py-5">
            <div className="flex items-center gap-3 rounded-2xl border border-border/80 bg-secondary/40 p-3.5">
              <DashboardAvatar user={user} size="lg" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{displayName}</p>
                {email ? <p className="truncate text-xs text-muted-foreground">{email}</p> : null}
                <p className="mt-0.5 text-[0.65rem] font-semibold tracking-[0.12em] text-accent uppercase">
                  {DASHBOARD_AREA_LABELS[area]}
                </p>
              </div>
            </div>

            <DashboardNavLinks
              area={area}
              pathname={pathname}
              onNavigate={() => setMobileOpen(false)}
            />

            <div className="mt-auto grid gap-2 border-t border-border/70 pt-4">
              {area === 'user' || area === 'seller' ? (
                <Button asChild variant="outline" className="w-full justify-start">
                  <Link
                    href={
                      area === 'seller' ? '/dashboard/seller/profile' : '/dashboard/user/profile'
                    }
                    onClick={() => setMobileOpen(false)}
                  >
                    <CircleUserRound aria-hidden="true" />
                    {area === 'seller' ? 'Seller profile' : 'Profile settings'}
                  </Link>
                </Button>
              ) : null}
              <Button
                type="button"
                variant="outline"
                className="w-full justify-center text-destructive hover:border-destructive/30 hover:bg-destructive/5"
                onClick={() => void handleSignOut()}
              >
                <LogOut aria-hidden="true" />
                Log out
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
