import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Tags } from 'lucide-react';
import { CategoryGrid } from '@/components/listings/category-grid';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHero } from '@/components/shared/page-hero';
import { Button } from '@/components/ui/button';
import { getPopularCategories } from '@/features/categories/api';
import type { CategoryCardData } from '@/types/category';

export const metadata: Metadata = {
  title: 'Categories',
  description:
    'Explore marketplace categories on Bechedaw.com — from electronics and furniture to books, fashion and home appliances.',
};

export default async function CategoriesPage() {
  await connection();

  let categories: CategoryCardData[] = [];
  let categoriesFailed = false;

  try {
    categories = await getPopularCategories();
  } catch {
    categoriesFailed = true;
  }

  return (
    <>
      <PageHero
        eyebrow="Categories"
        title="Every corner of the marketplace, in one place."
        description="Browse the kinds of pre-loved goods the community buys and sells. Pick a category to see what is waiting for a second home."
      />

      <section aria-labelledby="all-categories-heading" className="section-y">
        <div className="page-container grid gap-8">
          <div className="max-w-xl">
            <p className="eyebrow">Explore the catalogue</p>
            <h2
              id="all-categories-heading"
              className="mt-2 font-display text-3xl leading-tight font-semibold tracking-[-0.025em] sm:text-4xl"
            >
              Shop by category
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Browse live marketplace categories and see how many approved listings are waiting in
              each one.
            </p>
          </div>

          {categoriesFailed ? (
            <EmptyState
              icon={Tags}
              title="Categories could not be loaded"
              description="We could not load the marketplace categories right now. Please try again in a moment."
              action={
                <Button asChild variant="outline">
                  <Link href="/categories">Try again</Link>
                </Button>
              }
            />
          ) : categories.length === 0 ? (
            <EmptyState
              icon={Tags}
              title="No categories to browse yet"
              description="Active marketplace categories will appear here once they are published. In the meantime, explore listings or set up your seller account."
              action={
                <>
                  <Button asChild variant="outline">
                    <Link href="/listings">Browse listings</Link>
                  </Button>
                  <Button asChild>
                    <Link href="/become-a-seller">Become a seller</Link>
                  </Button>
                </>
              }
            />
          ) : (
            <CategoryGrid categories={categories} />
          )}

          <div className="mt-2 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/listings">Browse all listings</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/become-a-seller">Sell something</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
