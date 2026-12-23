'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ChevronDown, LayoutDashboard, LogOut, Package, Settings, Tag } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AUTH_CLEARED_EVENT } from '@/lib/api/client';
import { authClient } from '@/lib/auth/auth-client';
import { clearToken } from '@/lib/auth/token-store';
import { getAccountMenuItems } from '@/config/navigation';
import { cn } from '@/lib/utils/cn';
import { getInitials } from '@/lib/utils/format';

interface SessionUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
}

const ACCOUNT_ICONS = {
  dashboard: LayoutDashboard,
  orders: Package,
  listings: Tag,
  profile: Settings,
} as const;

function UserAvatar({
  name,
  image,
  size = 'md',
}: {
  name: string;
  image?: string | null;
  size?: 'sm' | 'md';
}) {
  const dimension = size === 'sm' ? 32 : 36;
  const sizeClass = size === 'sm' ? 'size-8' : 'size-9';

  if (image) {
    return (
      <Image
        src={image}
        alt=""
        width={dimension}
        height={dimension}
        unoptimized
        className={cn('shrink-0 rounded-full object-cover', sizeClass)}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-primary',
        sizeClass,
      )}
    >
      {getInitials(name)}
    </span>
  );
}

interface NavbarAccountProps {
  variant: 'desktop' | 'mobile';
  /** Called after navigating or signing out from the mobile sheet. */
  onNavigate?: () => void;
}

/**
 * Auth-aware navbar controls (NAV-04–NAV-06). Loaded client-side only so the
 * public shell can prerender without requiring browser public env at build time.
 */
export function NavbarAccount({ variant, onNavigate }: NavbarAccountProps) {
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();

  const user = session?.user as SessionUser | undefined;
  const displayName = user?.name?.trim() || 'Your account';
  const email = user?.email ?? '';
  const role = user?.role ?? null;
  const accountItems = getAccountMenuItems(role).filter(
    (item) => !item.sellersOnly || role === 'seller',
  );

  useEffect(() => {
    const handleAuthCleared = () => {
      void refetch();
    };
    window.addEventListener(AUTH_CLEARED_EVENT, handleAuthCleared);
    return () => window.removeEventListener(AUTH_CLEARED_EVENT, handleAuthCleared);
  }, [refetch]);

  const handleSignOut = async () => {
    try {
      await authClient.signOut();
    } catch {
      // Local credentials are cleared even if the network request fails.
    }
    clearToken();
    onNavigate?.();
    toast.success('You have been signed out');
    router.push('/');
    router.refresh();
  };

  if (isPending) {
    if (variant === 'mobile') {
      return (
        <div className="flex items-center gap-3" aria-busy="true" aria-label="Checking session">
          <span
            className="size-10 animate-pulse rounded-full bg-muted motion-reduce:animate-none"
            aria-hidden="true"
          />
          <span
            className="h-4 w-32 animate-pulse rounded-full bg-muted motion-reduce:animate-none"
            aria-hidden="true"
          />
        </div>
      );
    }
    return (
      <span
        className="block size-9 animate-pulse rounded-full bg-muted motion-reduce:animate-none"
        aria-hidden="true"
      />
    );
  }

  if (!user) {
    if (variant === 'mobile') {
      return (
        <div className="grid gap-2">
          <Button asChild variant="outline" className="w-full">
            <Link href="/login" onClick={onNavigate}>
              Log in
            </Link>
          </Button>
          <Button asChild className="w-full">
            <Link href="/register" onClick={onNavigate}>
              Register
            </Link>
          </Button>
        </div>
      );
    }

    return (
      <>
        <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
          <Link href="/login">Log in</Link>
        </Button>
        <Button asChild size="sm">
          <Link href="/register">Register</Link>
        </Button>
      </>
    );
  }

  if (variant === 'mobile') {
    return (
      <div className="grid gap-4">
        <div className="flex items-center gap-3">
          <UserAvatar name={displayName} image={user.image} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{displayName}</p>
            {email ? <p className="truncate text-xs text-muted-foreground">{email}</p> : null}
          </div>
        </div>
        <div className="grid gap-1">
          {accountItems.map((item) => {
            const Icon = ACCOUNT_ICONS[item.icon];
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground"
              >
                <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </div>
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
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Open account menu for ${displayName}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card p-1 pr-2.5 shadow-soft transition-colors hover:border-primary/30 hover:bg-secondary/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
        >
          <UserAvatar name={displayName} image={user.image} />
          <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex flex-col gap-0.5 px-2.5 py-2">
          <span className="truncate text-sm font-semibold text-foreground">{displayName}</span>
          {email ? (
            <span className="truncate text-xs font-normal text-muted-foreground">{email}</span>
          ) : null}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {accountItems.map((item) => {
          const Icon = ACCOUNT_ICONS[item.icon];
          return (
            <DropdownMenuItem key={item.href} asChild>
              <Link href={item.href}>
                <Icon aria-hidden="true" />
                {item.label}
              </Link>
            </DropdownMenuItem>
          );
        })}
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
  );
}
