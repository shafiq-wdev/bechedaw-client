import type { Metadata } from 'next';
import Link from 'next/link';
import { CategoryGrid } from '@/components/listings/category-grid';
import { PageHero } from '@/components/shared/page-hero';
import { Button } from '@/components/ui/button';
import { homeCategories } from '@/config/home';
import type { CategoryCardData } from '@/types/category';

export const metadata: Metadata = {
  title: 'Categories',
  description:
    'Explore marketplace categories on Bechedaw.com — from electronics and furniture to books, fashion and home appliances.',
};

/** Preview category tiles until this page is wired to `GET /categories`. */
const previewCategories: readonly CategoryCardData[] = homeCategories.map((category) => ({
  id: category.slug,
  name: category.name,
  description: category.description,
  href: `/listings?category=${encodeURIComponent(category.slug)}`,
  icon: category.icon,
  tone: category.tone,
}));

export default function CategoriesPage() {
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
              Category cards below show the planned marketplace sections. Live category data and
              active listing counts will load from the catalogue as it opens.
            </p>
          </div>

          <CategoryGrid categories={previewCategories} />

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
