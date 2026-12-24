import Link from 'next/link';
import { connection } from 'next/server';
import { PackageOpen } from 'lucide-react';
import { ProductGrid } from '@/components/listings/product-grid';
import { EmptyState } from '@/components/shared/empty-state';
import { MotionReveal } from '@/components/shared/motion-reveal';
import { Button } from '@/components/ui/button';
import { getFeaturedListings } from '@/features/listings/api';
import type { ProductCardData } from '@/types/listing';
import { HomeSectionError } from './home-section-error';
import { sectionErrorMessage } from './section-error-message';

/**
 * Featured listings (HOME-05–HOME-07) streamed from
 * `GET /listings/featured`: approved, featured listings shown newest first,
 * with an empty state when none exist and a retryable error state on failure.
 */
export async function FeaturedListingsSection() {
  // Render at request time so data is never baked into a build-time shell.
  await connection();

  let listings: ProductCardData[] = [];
  let error: unknown;
  let failed = false;

  try {
    listings = await getFeaturedListings();
  } catch (caught) {
    failed = true;
    error = caught;
  }

  if (failed) {
    return (
      <HomeSectionError
        title="Featured listings could not be loaded"
        description={sectionErrorMessage(
          error,
          'We could not load featured listings right now. Please try again in a moment.',
        )}
      />
    );
  }

  if (listings.length === 0) {
    return (
      <EmptyState
        icon={PackageOpen}
        title="No featured listings yet"
        description="Approved featured listings from our sellers will appear here as soon as they are published. Explore the catalogue or check back soon."
        action={
          <>
            <Button asChild variant="outline">
              <Link href="/listings">Browse all listings</Link>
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
      <ProductGrid items={listings} priorityCount={0} />
    </MotionReveal>
  );
}
