import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { BrandLogo } from '@/components/layout/brand-logo';
import { siteConfig } from '@/config/site';

const highlights = [
  'Approved sellers and moderated listings',
  'Reviews from buyers after delivered orders',
  'One account for buying and selling',
] as const;

/** Split-screen shell for authentication routes (`(auth)` group). */
export default function AuthLayout({ children }: Readonly<{ children: ReactNode }>) {
  const year = new Date().getFullYear();

  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex xl:p-14">
        <div
          className="absolute -top-24 -right-16 size-72 rounded-full bg-highlight/85"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-28 -left-20 size-72 rounded-full bg-accent/60"
          aria-hidden="true"
        />
        <div
          className="absolute top-1/2 right-10 size-4 rounded-full bg-primary-foreground/30"
          aria-hidden="true"
        />

        <div className="relative">
          <BrandLogo tone="inverse" />
        </div>

        <div className="relative grid max-w-md gap-6">
          <p className="text-xs font-semibold tracking-[0.16em] text-highlight uppercase">
            Welcome to Bechedaw.com
          </p>
          <p className="font-display text-5xl leading-[1.02] font-semibold tracking-[-0.03em]">
            Good things deserve a second home.
          </p>
          <p className="text-base leading-relaxed text-primary-foreground/75">
            Join neighbours buying and selling pre-owned furniture, electronics, books and more —
            with trust built into every step.
          </p>
          <ul className="mt-2 grid gap-3 text-sm text-primary-foreground/85">
            {highlights.map((highlight) => (
              <li key={highlight} className="flex items-center gap-3">
                <span className="size-1.5 shrink-0 rounded-full bg-highlight" aria-hidden="true" />
                {highlight}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-primary-foreground/55">
          © {year} {siteConfig.name}
        </p>
      </aside>

      <div className="flex min-h-dvh flex-col">
        <header className="page-container flex h-[4.5rem] items-center justify-between lg:hidden">
          <BrandLogo />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Home
          </Link>
        </header>

        <main
          id="main-content"
          className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:py-14"
        >
          <div className="w-full max-w-md">{children}</div>
        </main>

        <footer className="page-container hidden items-center justify-between gap-4 py-6 text-xs text-muted-foreground lg:flex">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-sm transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to home
          </Link>
          <span>{siteConfig.name}</span>
        </footer>
      </div>
    </div>
  );
}
