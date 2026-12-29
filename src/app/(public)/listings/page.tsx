import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { FilterX, PackageOpen, SearchX } from 'lucide-react';
import { SearchForm } from '@/components/layout/search-form';
import { ProductGrid } from '@/components/listings/product-grid';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHero } from '@/components/shared/page-hero';
import { PaginationNav } from '@/components/shared/pagination-nav';
import { Button } from '@/components/ui/button';
import { SellerCTA } from '@/components/listings/seller-cta';
import { getActiveCategories } from '@/features/categories/api';
import { getPublicListings } from '@/features/listings/api';
import { ListingsErrorState } from '@/features/listings/components/listings-error-state';
import { ListingsFilterBar } from '@/features/listings/components/listings-filter-bar';
import {
  buildListingsHref,
  parseListingSearchParams,
  toPublicListingsQuery,
  type ListingFilters,
} from '@/features/listings/params';
import type { PaginationMeta } from '@/types/common';
import type { CategoryDto } from '@/types/category';
import type { ProductCardData } from '@/types/listing';

export const metadata: Metadata = {
  title: 'Browse Listings',
  description:
    'Search and browse pre-owned goods from approved sellers on Bechedaw.com with backend-powered filters, sorting and pagination.',
};

interface ListingsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function describeResults(
  filters: ListingFilters,
  categories: readonly CategoryDto[],
  total: number | null,
): { title: string; description: string } {
  const categoryName = categories.find((category) => category.id === filters.category)?.name;

  if (filters.q.length > 0) {
    return {
      title: `Results for “${filters.q}”`,
      description:
        total === null
          ? 'Matching approved listings from across the marketplace.'
          : `${total} ${total === 1 ? 'listing matches' : 'listings match'} your search${categoryName ? ` in ${categoryName}` : ''}.`,
    };
  }
  if (categoryName) {
    return {
      title: categoryName,
      description:
        total === null
          ? `Approved listings in ${categoryName}.`
          : `${total} ${total === 1 ? 'listing' : 'listings'} in ${categoryName} from approved sellers.`,
    };
  }
  if (filters.category.length > 0) {
    return {
      title: 'Filtered listings',
      description:
        total === null
          ? 'Approved listings matching the selected category.'
          : `${total} ${total === 1 ? 'listing matches' : 'listings match'} the selected category.`,
    };
  }
  return {
    title: 'All listings',
    description:
      total === null
        ? 'Approved listings from sellers across the community.'
        : `${total} approved ${total === 1 ? 'listing' : 'listings'} from sellers across the community.`,
  };
}

export default async function ListingsPage({ searchParams }: ListingsPageProps) {
  await connection();

  const params = await searchParams;
  const parsed = parseListingSearchParams(params);

  const [categoriesResult, listingsResult] = await Promise.allSettled([
    getActiveCategories(),
    getPublicListings(toPublicListingsQuery(parsed.filters)),
  ]);

  const categories: CategoryDto[] =
    categoriesResult.status === 'fulfilled' ? categoriesResult.value : [];
  const categoriesUnavailable = categoriesResult.status === 'rejected';

  let listings: ProductCardData[] = [];
  let meta: PaginationMeta | null = null;
  let listingsFailed = false;

  if (listingsResult.status === 'rejected') {
    listingsFailed = true;
  } else if (listingsResult.value !== null) {
    listings = listingsResult.value.listings;
    meta = listingsResult.value.meta;
  }

  const heading = describeResults(parsed.filters, categories, meta?.total ?? null);
  const hasPagination = meta !== null && meta.totalPages > 1;
  const emptyTitle =
    parsed.hasActiveFilters || parsed.filters.q.length > 0
      ? 'No listings match these filters'
      : 'No listings are live yet';
  const emptyDescription =
    parsed.filters.q.length > 0
      ? 'Try a shorter search term, widen your price range or clear a filter to see more approved listings.'
      : parsed.hasActiveFilters
        ? 'Try widening your price range, changing the condition or clearing a filter to explore more of the marketplace.'
        : 'Approved listings from our sellers will appear here as soon as the catalogue opens. Check back soon or explore categories in the meantime.';
  const pastLastPage =
    meta !== null && meta.total > 0 && listings.length === 0 && parsed.filters.page > 1;

  return (
    <>
      <PageHero
        eyebrow="Browse listings"
        title="Find something worth a second look."
        description="Search pre-owned furniture, electronics, books and more from approved sellers in your community. Every listing shows its condition, price and location up front."
      >
        <SearchForm variant="panel" defaultQuery={parsed.filters.q} />
      </PageHero>

      <section aria-labelledby="listings-heading" className="section-y">
        <div className="page-container grid gap-8">
          <ListingsFilterBar
            categories={categories}
            filters={parsed.filters}
            issues={parsed.issues}
            categoriesUnavailable={categoriesUnavailable}
          />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">Live catalogue</p>
              <h2
                id="listings-heading"
                className="mt-2 font-display text-3xl leading-tight font-semibold tracking-[-0.025em] sm:text-4xl"
              >
                {heading.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {heading.description}
              </p>
            </div>
            {hasPagination && meta !== null ? (
              <p className="shrink-0 text-sm font-medium text-muted-foreground">
                Page {meta.page} of {meta.totalPages}
              </p>
            ) : null}
          </div>

          {!parsed.valid ? (
            <EmptyState
              icon={FilterX}
              title="Your filters need a quick correction"
              description={
                parsed.issues.map((issue) => issue.message).join(' ') ||
                'Please adjust the highlighted filters to continue.'
              }
              action={
                <Button asChild variant="outline">
                  <Link href="/listings">Clear all filters</Link>
                </Button>
              }
            />
          ) : listingsFailed ? (
            <ListingsErrorState />
          ) : (
            <>
              <ProductGrid
                items={listings}
                priorityCount={4}
                emptyState={
                  pastLastPage && meta !== null ? (
                    <EmptyState
                      icon={PackageOpen}
                      title="No listings on this page"
                      description="You have reached past the last page of results. Head back to the first page to keep browsing."
                      action={
                        <Button asChild>
                          <Link href={buildListingsHref({ ...parsed.filters, page: 1 })}>
                            Back to first page
                          </Link>
                        </Button>
                      }
                    />
                  ) : (
                    <EmptyState
                      icon={parsed.filters.q.length > 0 ? SearchX : PackageOpen}
                      title={emptyTitle}
                      description={emptyDescription}
                      action={
                        <>
                          {parsed.hasActiveFilters ? (
                            <Button asChild variant="outline">
                              <Link href="/listings">Clear filters</Link>
                            </Button>
                          ) : null}
                          <Button asChild>
                            <Link href="/categories">Explore categories</Link>
                          </Button>
                          {!parsed.hasActiveFilters ? (
                            <Button asChild variant="ghost">
                              <Link href="/become-a-seller">Become a seller</Link>
                            </Button>
                          ) : null}
                        </>
                      }
                    />
                  )
                }
              />
              {hasPagination && meta !== null ? (
                <PaginationNav
                  page={meta.page}
                  totalPages={meta.totalPages}
                  buildHref={(page) => buildListingsHref({ ...parsed.filters, page })}
                  ariaLabel="Listings pagination"
                />
              ) : null}
            </>
          )}
        </div>
      </section>
      <SellerCTA />
    </>
  );
}
