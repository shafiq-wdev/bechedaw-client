import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ClipboardList,
  PackagePlus,
  UserRoundPlus,
} from 'lucide-react';
import { MotionReveal } from '@/components/shared/motion-reveal';
import { PageHero } from '@/components/shared/page-hero';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Become a Seller',
  description:
    'Turn pre-loved items into someone else’s next favourite. Learn how seller accounts work on Bechedaw.com.',
};

const sellerSteps = [
  {
    title: 'Create a seller account',
    description:
      'Register with the “Sell” role. You will get a seller dashboard for your shop and listings.',
    icon: UserRoundPlus,
  },
  {
    title: 'Complete your shop details',
    description:
      'Tell us about your shop and submit the requested verification details from your dashboard.',
    icon: ClipboardList,
  },
  {
    title: 'List once you are approved',
    description:
      'After approval you can add listings with photos, pricing and condition. New listings are reviewed before going live.',
    icon: PackagePlus,
  },
] as const;

const sellerBenefits = [
  'A dedicated seller dashboard for your shop and listings',
  'Listings reviewed before publishing, so buyers trust what they see',
  'Buyer reviews on delivered orders to build your reputation',
  'Clear order and payment status as sales progress',
] as const;

export default function BecomeASellerPage() {
  return (
    <>
      <PageHero
        eyebrow="Become a seller"
        title="Turn pre-loved items into someone else's next favourite."
        description="If you have quality things you no longer use, Bechedaw.com gives them a second life in front of buyers who value them. Here is how selling works."
      >
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/register?role=seller">
              Create seller account
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/login">Log in to your account</Link>
          </Button>
        </div>
        <p className="mt-4 inline-flex items-center gap-2 text-sm text-muted-foreground">
          <BadgeCheck className="size-4 text-success" aria-hidden="true" />
          Every seller application is reviewed before listings go live.
        </p>
      </PageHero>

      <section aria-labelledby="seller-steps-heading" className="section-y">
        <div className="page-container">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="eyebrow">How it works</p>
            <h2
              id="seller-steps-heading"
              className="mt-2 font-display text-3xl leading-tight font-semibold tracking-[-0.025em] sm:text-4xl"
            >
              Three steps from spare room to shopfront.
            </h2>
          </div>

          <ol className="grid gap-4 md:grid-cols-3">
            {sellerSteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <li key={step.title} className="h-full">
                  <MotionReveal delay={index * 0.06} className="h-full">
                    <article className="flex h-full flex-col gap-4 rounded-2xl border border-border/90 bg-card p-6 shadow-soft">
                      <div className="flex items-center justify-between">
                        <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-primary">
                          <Icon className="size-6" strokeWidth={1.7} aria-hidden="true" />
                        </span>
                        <span
                          className="font-display text-4xl leading-none font-semibold text-border"
                          aria-hidden="true"
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h3 className="font-display text-2xl leading-tight tracking-[-0.015em]">
                        {step.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {step.description}
                      </p>
                    </article>
                  </MotionReveal>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section
        aria-labelledby="seller-benefits-heading"
        className="border-y border-border/70 bg-secondary/50"
      >
        <div className="page-container section-y grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <p className="eyebrow">Built for sellers</p>
            <h2
              id="seller-benefits-heading"
              className="mt-3 font-display text-3xl leading-[1.08] font-semibold tracking-[-0.025em] sm:text-4xl"
            >
              A calmer way to pass things on.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
              Selling on Bechedaw is designed to be straightforward: clear steps, honest listings
              and buyers who arrive with context.
            </p>
            <Button asChild className="mt-6">
              <Link href="/register?role=seller">
                Start your seller account
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <ul className="grid gap-3">
            {sellerBenefits.map((benefit) => (
              <li
                key={benefit}
                className="flex items-start gap-3 rounded-2xl border border-border/90 bg-card p-4 text-sm leading-relaxed text-foreground shadow-soft sm:text-base"
              >
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                  <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                </span>
                {benefit}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="seller-questions-heading" className="section-y">
        <div className="page-container grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="eyebrow">Good to know</p>
            <h2
              id="seller-questions-heading"
              className="mt-3 font-display text-3xl leading-[1.08] font-semibold tracking-[-0.025em] sm:text-4xl"
            >
              Already have an account?
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Log in and open your dashboard to check your seller status or start an application.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="outline">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild variant="ghost">
                <Link href="/contact">Ask a question</Link>
              </Button>
            </div>
          </div>

          <dl className="grid gap-5 rounded-2xl border border-border/90 bg-card p-6 shadow-soft sm:p-8">
            <div className="grid gap-1.5">
              <dt className="font-display text-xl leading-snug tracking-[-0.01em]">
                What can I sell?
              </dt>
              <dd className="text-sm leading-relaxed text-muted-foreground">
                Pre-owned goods with clear photos and an honest description of their condition —
                from furniture and electronics to books, fashion and home appliances.
              </dd>
            </div>
            <div className="grid gap-1.5 border-t border-border pt-5">
              <dt className="font-display text-xl leading-snug tracking-[-0.01em]">
                Why are listings reviewed?
              </dt>
              <dd className="text-sm leading-relaxed text-muted-foreground">
                Moderation keeps the catalogue useful and builds buyer confidence. It also gives
                your listing the best chance of being found by the right person.
              </dd>
            </div>
            <div className="grid gap-1.5 border-t border-border pt-5">
              <dt className="font-display text-xl leading-snug tracking-[-0.01em]">
                How do reviews work?
              </dt>
              <dd className="text-sm leading-relaxed text-muted-foreground">
                Buyers can leave one review after a delivered order. Reviews are public on seller
                profiles, and abusive or spammy reviews can be removed by moderators.
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
