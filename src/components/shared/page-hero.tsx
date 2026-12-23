import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
  align?: 'left' | 'center';
  className?: string;
}

/** Shared editorial page header used by static public pages. */
export function PageHero({
  eyebrow,
  title,
  description,
  children,
  align = 'left',
  className,
}: PageHeroProps) {
  const centered = align === 'center';

  return (
    <section
      className={cn(
        'relative overflow-hidden border-b border-border/70 bg-secondary/40',
        className,
      )}
    >
      <div
        className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-highlight/20"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-28 left-1/3 size-56 rounded-full bg-accent-soft/70"
        aria-hidden="true"
      />
      <div className="page-container relative py-14 sm:py-20 lg:py-24">
        <p className="eyebrow">{eyebrow}</p>
        <h1
          className={cn(
            'mt-3 max-w-3xl font-display text-4xl leading-[1.02] font-semibold tracking-[-0.03em] text-foreground sm:text-5xl lg:text-6xl',
            centered && 'mx-auto',
          )}
        >
          {title}
        </h1>
        <p
          className={cn(
            'mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg',
            centered && 'mx-auto',
          )}
        >
          {description}
        </p>
        {children ? <div className="mt-8 max-w-2xl">{children}</div> : null}
      </div>
    </section>
  );
}
