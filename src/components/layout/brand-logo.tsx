import Link from 'next/link';
import { cn } from '@/lib/utils/cn';

interface BrandLogoProps {
  tone?: 'default' | 'inverse';
  className?: string;
  /** Optional click handler for closing mobile menus. */
  onClick?: () => void;
}

/** Bechedaw.com wordmark and mark (NAV-01). */
export function BrandLogo({ tone = 'default', className, onClick }: BrandLogoProps) {
  const inverse = tone === 'inverse';

  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="Bechedaw.com — home"
      className={cn(
        'inline-flex shrink-0 items-center gap-2.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        className,
      )}
    >
      <svg viewBox="0 0 64 64" className="size-10 shrink-0" aria-hidden="true">
        <rect
          width="64"
          height="64"
          rx="18"
          className={inverse ? 'fill-[#fbf8f1]' : 'fill-primary'}
        />
        <path
          d="M17 34.5c0-8.6 6.4-15.5 15-15.5 4.2 0 7.7 1.4 10.2 3.8l-4.1 4.7c-1.6-1.5-3.6-2.3-6.1-2.3-4.6 0-8.2 3.9-8.2 9.3 0 5.4 3.6 9.3 8.2 9.3 2.9 0 5.1-1 6.8-2.5l4 4.7c-2.7 2.4-6.4 3.8-10.8 3.8-8.6 0-15-6.7-15-15.3Z"
          className={inverse ? 'fill-primary' : 'fill-primary-foreground'}
        />
        <circle cx="45" cy="20" r="6" className="fill-highlight" />
      </svg>
      <span
        className={cn(
          'font-display text-[1.4rem] leading-none font-semibold tracking-[-0.025em]',
          inverse ? 'text-primary-foreground' : 'text-foreground',
        )}
      >
        Bechedaw
        <span
          className={cn(
            'text-[0.82em] font-medium',
            inverse ? 'text-primary-foreground/65' : 'text-muted-foreground',
          )}
        >
          .com
        </span>
      </span>
    </Link>
  );
}
