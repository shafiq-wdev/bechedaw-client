import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { BrandLogo } from '@/components/layout/brand-logo';

interface StatusPageProps {
  code: string;
  title: string;
  description: string;
  actions?: ReactNode;
  icon?: LucideIcon;
}

/** Shared shell for 404/403-style status pages outside the public layout. */
export function StatusPage({ code, title, description, actions, icon: Icon }: StatusPageProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="page-container flex h-[4.5rem] items-center">
        <BrandLogo />
      </header>

      <main
        id="main-content"
        className="page-container flex flex-1 items-center justify-center py-10 sm:py-14"
      >
        <div className="relative w-full max-w-2xl overflow-hidden rounded-[2rem] border border-border/90 bg-card px-6 py-12 text-center shadow-soft sm:px-12 sm:py-16">
          <div
            className="absolute -top-16 -right-14 size-40 rounded-full bg-highlight/35"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-16 -left-12 size-36 rounded-full bg-accent-soft"
            aria-hidden="true"
          />

          <div className="relative">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
              {Icon ? (
                <Icon className="size-6" aria-hidden="true" />
              ) : (
                <span className="font-display text-xl leading-none font-semibold">{code}</span>
              )}
            </span>
            <p className="mt-5 text-xs font-semibold tracking-[0.2em] text-accent uppercase">
              Error {code}
            </p>
            <h1 className="mt-2 font-display text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
              {title}
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              {description}
            </p>
            {actions ? (
              <div className="mt-8 flex flex-wrap justify-center gap-3">{actions}</div>
            ) : null}
          </div>
        </div>
      </main>

      <p className="page-container pb-8 text-center text-xs text-muted-foreground">
        Bechedaw.com — good things deserve a second home.
      </p>
    </div>
  );
}
