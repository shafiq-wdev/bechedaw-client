import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils/cn';

interface SearchFormProps {
  /** `compact` is the navbar pill; `panel` is the stacked mobile/page variant. */
  variant?: 'compact' | 'panel';
  defaultQuery?: string;
  className?: string;
}

/**
 * Progressive-enhancement listing search (NAV-03). Submits a GET request to
 * `/listings?q=…`, so it works before any client JavaScript hydrates.
 */
export function SearchForm({ variant = 'compact', defaultQuery = '', className }: SearchFormProps) {
  if (variant === 'compact') {
    return (
      <form role="search" action="/listings" method="get" className={cn('relative', className)}>
        <Input
          type="search"
          name="q"
          aria-label="Search listings"
          defaultValue={defaultQuery}
          placeholder="Search…"
          autoComplete="off"
          className="h-11 rounded-full border-border/80 bg-card/80 pr-12 pl-10 text-sm shadow-none"
        />
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <button
          type="submit"
          aria-label="Search listings"
          className="absolute top-1 right-1 inline-flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
        >
          <Search className="size-4" aria-hidden="true" />
        </button>
      </form>
    );
  }

  return (
    <form role="search" action="/listings" method="get" className={cn('flex gap-2', className)}>
      <div className="relative min-w-0 flex-1">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          name="q"
          aria-label="Search listings"
          defaultValue={defaultQuery}
          placeholder="Search listings…"
          autoComplete="off"
          className="pl-10"
        />
      </div>
      <Button type="submit" className="shrink-0">
        Search
      </Button>
    </form>
  );
}
