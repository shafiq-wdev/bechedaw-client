import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Handshake, Recycle, Users } from 'lucide-react';
import { PageHero } from '@/components/shared/page-hero';
import { MotionReveal } from '@/components/shared/motion-reveal';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Bechedaw.com is a community marketplace for buying and selling pre-owned goods with approved sellers, moderated listings and real buyer reviews.',
};

const principles = [
  {
    title: 'Community first',
    description:
      'Bechedaw is built around neighbours, not anonymous storefronts. Seller checks, clear profiles and reviews keep exchanges human and accountable.',
    icon: Users,
  },
  {
    title: 'Clarity over cleverness',
    description:
      'Condition, price and location should be easy to find. Listings are reviewed so buyers can compare honestly and sellers can present their items well.',
    icon: Handshake,
  },
  {
    title: 'More life in every thing',
    description:
      'A sturdy chair or a well-kept camera does not stop being useful after one owner. Passing things on keeps value moving through the community.',
    icon: Recycle,
  },
] as const;

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Bechedaw.com"
        title="A marketplace that feels like your neighbourhood."
        description="We are building a place where pre-loved goods find new owners without the guesswork — where sellers are reviewed, listings are moderated and buyers hear from people who actually bought the item."
      />

      <section aria-labelledby="story-heading" className="section-y">
        <div className="page-container grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <p className="eyebrow">Why we exist</p>
            <h2
              id="story-heading"
              className="mt-3 font-display text-3xl leading-[1.08] font-semibold tracking-[-0.025em] sm:text-4xl"
            >
              Good things should keep moving.
            </h2>
          </div>
          <div className="grid gap-5 text-base leading-relaxed text-muted-foreground">
            <p>
              Most of us have a shelf, cupboard or corner filled with things we no longer use — and
              a list of things we would rather buy used than brand new. Bechedaw.com connects those
              two realities in one straightforward marketplace.
            </p>
            <p>
              Rather than an endless feed of unknown sellers, the marketplace is structured around
              trust. Seller applications are reviewed before a shop goes live, new and edited
              listings are checked, and buyers can leave reviews after a delivered order.
            </p>
            <p>
              The result is a calmer way to buy and sell: fewer surprises for buyers, a fair hearing
              for sellers and a catalogue that stays useful as it grows.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild>
                <Link href="/listings">Explore listings</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/become-a-seller">Become a seller</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="principles-heading"
        className="border-y border-border/70 bg-secondary/50"
      >
        <div className="page-container section-y">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="eyebrow">What guides us</p>
            <h2
              id="principles-heading"
              className="mt-2 font-display text-3xl leading-tight font-semibold tracking-[-0.025em] sm:text-4xl"
            >
              Three ideas behind every decision.
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {principles.map((principle, index) => {
              const Icon = principle.icon;
              return (
                <MotionReveal key={principle.title} delay={index * 0.06} className="h-full">
                  <article className="flex h-full flex-col gap-4 rounded-2xl border border-border/90 bg-card p-6 shadow-soft">
                    <span className="flex size-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
                      <Icon className="size-6" strokeWidth={1.7} aria-hidden="true" />
                    </span>
                    <h3 className="font-display text-2xl leading-tight tracking-[-0.015em]">
                      {principle.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {principle.description}
                    </p>
                  </article>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-labelledby="about-cta-heading" className="section-y">
        <div className="page-container">
          <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-12 text-primary-foreground shadow-lift sm:px-10 sm:py-14">
            <div
              className="absolute -top-16 -right-10 size-48 rounded-full bg-highlight/85"
              aria-hidden="true"
            />
            <div className="relative grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-highlight uppercase">
                  Join the community
                </p>
                <h2
                  id="about-cta-heading"
                  className="mt-3 max-w-2xl font-display text-3xl leading-[1.08] font-semibold tracking-[-0.025em] sm:text-4xl"
                >
                  Whether you are clearing space or hunting for a find, there is a place for you
                  here.
                </h2>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
                <Button asChild size="lg" variant="accent">
                  <Link href="/become-a-seller">
                    Start Selling
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-primary-foreground/25 bg-transparent text-primary-foreground shadow-none hover:border-primary-foreground/45 hover:bg-primary-foreground/10"
                >
                  <Link href="/listings">Explore Listings</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
