import Link from 'next/link';
import { connection } from 'next/server';
import { Tags } from 'lucide-react';
import { CategoryGrid } from '@/components/listings/category-grid';
import { EmptyState } from '@/components/shared/empty-state';
import { MotionReveal } from '@/components/shared/motion-reveal';
import { Button } from '@/components/ui/button';
import { getPopularCategories } from '@/features/categories/api';
import type { CategoryCardData } from '@/types/category';
import { HomeSectionError } from './home-section-error';
import { sectionErrorMessage } from './section-error-message';

/**
 * Popular categories (HOME-09) streamed from active categories returned by
 * `GET /categories`, with empty and retryable error states (HOME-07).
 */
export async function PopularCategoriesSection() {
  // Render at request time so data is never baked into a build-time shell.
  await connection();

  let categories: CategoryCardData[] = [];
  let error: unknown;
  let failed = false;

  try {
    categories = await getPopularCategories();
  } catch (caught) {
    failed = true;
    error = caught;
  }

  if (failed) {
    return (
      <HomeSectionError
        title="Categories could not be loaded"
        description={sectionErrorMessage(
          error,
          'We could not load categories right now. Please try again in a moment.',
        )}
      />
    );
  }

  if (categories.length === 0) {
    return (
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
    );
  }

  return (
    <MotionReveal>
      <CategoryGrid categories={categories} />
    </MotionReveal>
  );
}
