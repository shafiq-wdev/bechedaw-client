import type { ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface AuthCardShellProps {
  readonly eyebrow: string;
  readonly title: string;
  readonly description: string;
  readonly children: ReactNode;
}

/** Shared heading + card layout for login and registration routes. */
export function AuthCardShell({ eyebrow, title, description, children }: AuthCardShellProps) {
  return (
    <div className="grid gap-7">
      <div className="grid gap-2.5">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="font-display text-4xl leading-[1.04] font-semibold tracking-[-0.03em] sm:text-5xl">
          {title}
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{description}</p>
      </div>

      <Card className="gap-0 py-6 shadow-soft sm:py-8">
        <CardContent className="grid gap-6 px-5 sm:px-8">{children}</CardContent>
      </Card>
    </div>
  );
}

interface AuthSessionLoadingProps {
  readonly label?: string;
}

/** Placeholder shown while the existing session is checked before auth forms. */
export function AuthSessionLoading({ label = 'Checking your session…' }: AuthSessionLoadingProps) {
  return (
    <div className="grid gap-7">
      <div className="grid gap-2.5" aria-hidden="true">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-11 w-4/5" />
        <Skeleton className="h-4 w-full" />
      </div>
      <Card className="py-6 shadow-soft sm:py-8">
        <CardContent className="flex items-center justify-center gap-3 px-5 py-8 text-sm text-muted-foreground sm:px-8">
          <LoaderCircle
            className="size-4 animate-spin text-primary motion-reduce:animate-none"
            aria-hidden="true"
          />
          <p role="status">{label}</p>
        </CardContent>
      </Card>
    </div>
  );
}
