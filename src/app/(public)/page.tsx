import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { HeroArt } from '@/components/shared/hero-art';
import { MotionReveal } from '@/components/shared/motion-reveal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { homeSteps, homeValues } from '@/config/home';
import { FeaturedListingsSection } from '@/features/home/components/featured-listings-section';
import {
  CategoryGridSkeleton,
  FeaturedListingsSkeleton,
} from '@/features/home/components/home-skeletons';
import { PopularCategoriesSection } from '@/features/home/components/popular-categories-section';
import { TestimonialsSection } from '@/features/home/components/testimonials-section';
import { cn } from '@/lib/utils/cn';

const heroHighlights = ['Approved sellers', 'Moderated listings', 'Reviews from buyers'] as const;

export default function HomePage() {
  return (
    <>
      {/* Hero (HOME-01–HOME-04) */}
      <section className="relative overflow-hidden">
        <div className="page-container grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-24">
          <MotionReveal className="relative z-10 max-w-2xl">
            <Badge
              variant="accent"
              className="mb-5 px-3 py-1 text-[0.7rem] tracking-[0.08em] uppercase"
            >
              A community marketplace for pre-loved goods
            </Badge>
            <h1 className="font-display text-[2.75rem] leading-[1] font-semibold tracking-[-0.035em] text-foreground sm:text-6xl lg:text-[4.4rem]">
              Good things deserve a{' '}
              <span className="relative inline-block text-accent">
                second home
                <svg
                  viewBox="0 0 220 12"
                  preserveAspectRatio="none"
                  className="absolute -bottom-1 left-0 h-2.5 w-full text-highlight sm:-bottom-2"
                  aria-hidden="true"
                >
                  <path
                    d="M3 8.5C48 2.5 120 2 217 6.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              .
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Bechedaw.com brings neighbours together to buy and sell pre-owned furniture, books,
              electronics and more — with approved sellers, moderated listings and reviews you can
              trust.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/become-a-seller">
                  Start Selling
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/listings">Explore Listings</Link>
              </Button>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-muted-foreground">
              {heroHighlights.map((highlight) => (
                <li key={highlight} className="inline-flex items-center gap-2">
                  <span className="flex size-5 items-center justify-center rounded-full bg-success-soft text-success">
                    <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                  </span>
                  {highlight}
                </li>
              ))}
            </ul>
          </MotionReveal>

          <MotionReveal delay={0.08} className="relative">
            <HeroArt />
          </MotionReveal>
        </div>
      </section>

      {/* Popular categories (HOME-09) */}
      <section aria-labelledby="categories-heading" className="section-y pt-6 sm:pt-8 lg:pt-10">
        <div className="page-container">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <p className="eyebrow">Browse by category</p>
              <h2
                id="categories-heading"
                className="mt-2 font-display text-3xl leading-tight font-semibold tracking-[-0.025em] sm:text-4xl"
              >
                Popular categories
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Start with a corner of the marketplace and see what the community has to offer.
              </p>
            </div>
            <Button asChild variant="ghost" size="sm" className="self-start sm:self-auto">
              <Link href="/categories">
                All categories
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <Suspense fallback={<CategoryGridSkeleton />}>
            <PopularCategoriesSection />
          </Suspense>
        </div>
      </section>

      {/* Featured listings (HOME-05–HOME-07) */}
      <section aria-labelledby="featured-heading" className="section-y pt-4 sm:pt-6 lg:pt-8">
        <div className="page-container">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <p className="eyebrow">Fresh finds</p>
              <h2
                id="featured-heading"
                className="mt-2 font-display text-3xl leading-tight font-semibold tracking-[-0.025em] sm:text-4xl"
              >
                Featured listings
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                A hand-picked selection of approved, featured finds from sellers across the
                community.
              </p>
            </div>
            <Button asChild variant="ghost" size="sm" className="self-start sm:self-auto">
              <Link href="/listings">
                Browse all listings
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <Suspense fallback={<FeaturedListingsSkeleton />}>
            <FeaturedListingsSection />
          </Suspense>
        </div>
      </section>

      {/* How it works (HOME-08) */}
      <section aria-labelledby="how-heading" className="border-y border-border/70 bg-secondary/50">
        <div className="page-container section-y grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow">How Bechedaw.com works</p>
            <h2
              id="how-heading"
              className="mt-3 font-display text-3xl leading-[1.08] font-semibold tracking-[-0.025em] sm:text-4xl"
            >
              From spare room to second home in four simple steps.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              Whether you are clearing space or hunting for something specific, the process is
              designed to stay clear from first hello to final review.
            </p>
            <Button asChild variant="outline" className="mt-6">
              <Link href="/about">
                Learn about our community
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <ol className="grid gap-4 sm:grid-cols-2">
            {homeSteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <li key={step.title} className="h-full">
                  <MotionReveal delay={index * 0.06} className="h-full">
                    <div className="flex h-full flex-col gap-4 rounded-2xl border border-border/90 bg-card p-6 shadow-soft">
                      <div className="flex items-center justify-between">
                        <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
                          <Icon className="size-5" aria-hidden="true" />
                        </span>
                        <span
                          className="font-display text-4xl leading-none font-semibold text-border"
                          aria-hidden="true"
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <div className="grid gap-1.5">
                        <h3 className="font-display text-xl leading-snug tracking-[-0.01em]">
                          {step.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  </MotionReveal>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Why choose Bechedaw (HOME-10) */}
      <section aria-labelledby="values-heading" className="section-y">
        <div className="page-container">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="eyebrow">Why choose Bechedaw.com</p>
            <h2
              id="values-heading"
              className="mt-2 font-display text-3xl leading-tight font-semibold tracking-[-0.025em] sm:text-4xl"
            >
              Built on community trust, not guesswork.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Fewer surprises for buyers, a fair hearing for sellers and a catalogue that stays
              useful.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {homeValues.map((value, index) => {
              const Icon = value.icon;
              return (
                <MotionReveal
                  key={value.title}
                  delay={index * 0.05}
                  className={cn(
                    'h-full',
                    value.wide ? 'sm:col-span-2 lg:col-span-3' : 'lg:col-span-2',
                  )}
                >
                  <div className="flex h-full flex-col gap-3 rounded-2xl border border-border/90 bg-card p-6 shadow-soft">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="font-display text-xl leading-snug tracking-[-0.01em]">
                      {value.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {value.description}
                    </p>
                  </div>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Customer testimonials (HOME-11) */}
      <Suspense fallback={null}>
        <TestimonialsSection />
      </Suspense>

      {/* Seller CTA (HOME-12) */}
      <section aria-labelledby="seller-cta-heading" className="pb-16 sm:pb-20 lg:pb-24">
        <div className="page-container">
          <MotionReveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-12 text-primary-foreground shadow-lift sm:px-10 sm:py-14 lg:px-16 lg:py-16">
              <div
                className="absolute -top-20 -right-16 size-56 rounded-full bg-highlight/90"
                aria-hidden="true"
              />
              <div
                className="absolute -bottom-24 -left-12 size-52 rounded-full bg-accent/70"
                aria-hidden="true"
              />
              <div
                className="absolute top-8 right-1/3 size-4 rounded-full bg-primary-foreground/30"
                aria-hidden="true"
              />

              <div className="relative grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold tracking-[0.16em] text-highlight uppercase">
                    Sell with Bechedaw
                  </p>
                  <h2
                    id="seller-cta-heading"
                    className="mt-3 font-display text-3xl leading-[1.05] font-semibold tracking-[-0.025em] sm:text-4xl lg:text-5xl"
                  >
                    Your pre-loved pieces are someone&apos;s next favourite.
                  </h2>
                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-primary-foreground/75 sm:text-base">
                    Create a seller account, list what you no longer need and reach buyers across
                    the community. Good things stay in use for longer.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
                  <Button asChild size="lg" variant="accent">
                    <Link href="/become-a-seller">
                      Become a seller
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="border-primary-foreground/25 bg-transparent text-primary-foreground shadow-none hover:border-primary-foreground/45 hover:bg-primary-foreground/10"
                  >
                    <Link href="/register?role=seller">Create seller account</Link>
                  </Button>
                </div>
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>
    </>
  );
}
