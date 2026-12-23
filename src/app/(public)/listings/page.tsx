import type { Metadata } from 'next';
import Link from 'next/link';
import { PackageOpen, SearchX } from 'lucide-react';
import { SearchForm } from '@/components/layout/search-form';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHero } from '@/components/shared/page-hero';
import { Button } from '@/components/ui/button';
import { homeCategories } from '@/config/home';
import { cn } from '@/lib/utils/cn';

export const metadata: Metadata = {
  title: 'Browse Listings',
  description: 'Search and browse pre-owned goods listed by approved sellers on Bechedaw.com.',
};

interface ListingsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstValue(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === 'string' ? raw : undefined;
}

export default async function ListingsPage({ searchParams }: ListingsPageProps) {
  const params = await searchParams;
  const query = (firstValue(params.q) ?? '').trim().slice(0, 120);
  const categorySlug = firstValue(params.category);
  const activeCategory = homeCategories.find((category) => category.slug === categorySlug);

  const emptyTitle = query
    ? `No live listings match “${query}” yet`
    : activeCategory
      ? `No live listings in ${activeCategory.name} yet`
      : 'The catalogue is opening soon';

  const emptyDescription = query
    ? 'Search is ready — results will appear here as soon as sellers publish approved listings.'
    : activeCategory
      ? 'This category is ready for listings. Be the first to list something in it, or explore the rest of the marketplace.'
      : 'Live listings from approved sellers will appear here once the catalogue opens. In the meantime, explore categories or set up your seller account.';

  return (
    <>
      <PageHero
        eyebrow="Browse listings"
        title="Find something worth a second look."
        description="Search pre-owned furniture, electronics, books and more from sellers in your community. Every approved listing will show its condition, price and location up front."
      >
        <SearchForm variant="panel" defaultQuery={query} />
      </PageHero>

      <section aria-labelledby="listings-heading" className="section-y">
        <div className="page-container grid gap-8">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <p className="eyebrow">Filter by category</p>
              <nav aria-label="Listing categories" className="flex flex-wrap gap-2">
                <Link
                  href="/listings"
                  aria-current={!activeCategory ? 'page' : undefined}
                  className={cn(
                    'rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none',
                    !activeCategory
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-foreground/80 hover:border-primary/30 hover:bg-secondary/60 hover:text-foreground',
                  )}
                >
                  All categories
                </Link>
                {homeCategories.map((category) => {
                  const active = activeCategory?.slug === category.slug;
                  return (
                    <Link
                      key={category.slug}
                      href={`/listings?category=${encodeURIComponent(category.slug)}`}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none',
                        active
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-card text-foreground/80 hover:border-primary/30 hover:bg-secondary/60 hover:text-foreground',
                      )}
                    >
                      {category.name}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-end justify-between gap-4">
              <div>
                <h2
                  id="listings-heading"
                  className="font-display text-3xl leading-tight font-semibold tracking-[-0.025em]"
                >
                  {activeCategory ? activeCategory.name : 'Listings'}
                </h2>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {activeCategory
                    ? activeCategory.description
                    : 'Live search, price filters and sorting arrive with the listing catalogue.'}
                </p>
              </div>
            </div>

            <EmptyState
              icon={query ? SearchX : PackageOpen}
              title={emptyTitle}
              description={emptyDescription}
              className="py-16 sm:py-20"
              action={
                <>
                  {query || activeCategory ? (
                    <Button asChild variant="outline">
                      <Link href="/listings">Clear filters</Link>
                    </Button>
                  ) : null}
                  <Button asChild>
                    <Link href="/categories">Explore categories</Link>
                  </Button>
                  <Button asChild variant="ghost">
                    <Link href="/become-a-seller">Become a seller</Link>
                  </Button>
                </>
              }
            />
          </div>
        </div>
      </section>
    </>
  );
}
