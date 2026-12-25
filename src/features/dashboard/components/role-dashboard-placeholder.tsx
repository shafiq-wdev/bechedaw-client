import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, ShoppingBag, Store, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';
import type { DashboardArea } from '../navigation';
import { DashboardPageHeader } from './dashboard-page-header';

interface RoleDashboardPlaceholderProps {
  readonly area: Exclude<DashboardArea, 'user'>;
}

const CONTENT: Record<
  Exclude<DashboardArea, 'user'>,
  {
    readonly eyebrow: string;
    readonly title: string;
    readonly description: string;
    readonly note: string;
    readonly icon: LucideIcon;
    readonly planned: readonly string[];
  }
> = {
  seller: {
    eyebrow: 'Seller dashboard',
    title: 'Seller tools are on the way',
    description:
      'Your seller account is set up, but listing management, sales and fulfilment screens are not part of this milestone yet.',
    note: 'In the meantime, you can browse the marketplace. Your seller workspace will grow here as listing and fulfilment tools become available.',
    icon: Store,
    planned: [
      'Create and manage listings with images and pricing',
      'Track sales, shipping and delivery for each order',
      'Manage your shop profile and business details',
    ],
  },
  admin: {
    eyebrow: 'Admin dashboard',
    title: 'Admin tools are on the way',
    description:
      'Admin operations are not part of this milestone yet. This page will grow into the moderation and management workspace.',
    note: 'In the meantime, you can browse the marketplace. Admin moderation and management tools will appear here when they are available.',
    icon: Wrench,
    planned: [
      'Review and moderate pending listings',
      'Approve or reject seller applications',
      'Manage users, sellers and categories',
    ],
  },
};

/** Honest placeholder for seller/admin dashboards that are outside this milestone. */
export function RoleDashboardPlaceholder({ area }: RoleDashboardPlaceholderProps) {
  const content = CONTENT[area];
  const Icon = content.icon;

  return (
    <div className="grid gap-6">
      <DashboardPageHeader
        eyebrow={content.eyebrow}
        title={content.title}
        description={content.description}
      />

      <Card className="overflow-hidden">
        <CardHeader className="gap-3">
          <span
            className={cn(
              'flex size-12 items-center justify-center rounded-2xl',
              area === 'seller' ? 'bg-accent-soft text-accent' : 'bg-secondary text-primary',
            )}
          >
            <Icon className="size-6" aria-hidden="true" />
          </span>
          <CardTitle>What is coming here</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5">
          <ul className="grid gap-2.5 text-sm leading-relaxed text-muted-foreground sm:grid-cols-3">
            {content.planned.map((item) => (
              <li
                key={item}
                className="rounded-xl border border-border/80 bg-secondary/35 px-4 py-3"
              >
                {item}
              </li>
            ))}
          </ul>
          <p className="rounded-xl border border-border/80 bg-card px-4 py-3 text-sm leading-relaxed text-muted-foreground shadow-soft">
            {content.note}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/listings">
                <ShoppingBag aria-hidden="true" />
                Browse listings
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">
                Back to home
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
