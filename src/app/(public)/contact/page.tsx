import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Mail, MapPin, MessageCircle } from 'lucide-react';
import { PageHero } from '@/components/shared/page-hero';
import { Button } from '@/components/ui/button';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with the Bechedaw.com team by email, or find us on X and Instagram.',
};

const faqs = [
  {
    question: 'How do I start selling?',
    answer:
      'Head to the Become a Seller page to create a seller account. Once your application is reviewed and approved, you can publish listings from your seller dashboard.',
  },
  {
    question: 'How are sellers approved?',
    answer:
      'Our team reviews each seller application before a shop goes live. We look at the shop details provided during registration so buyers know who they are buying from.',
  },
  {
    question: 'How do I report a listing or ask about an order?',
    answer:
      'Email us with the listing or order reference and a short description of the issue. We read every message and reply as soon as we can.',
  },
] as const;

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Say hello — we're listening."
        description="Questions about buying, selling or your account? Email is the best way to reach the Bechedaw.com team. We read every message."
      />

      <section aria-labelledby="contact-details-heading" className="section-y">
        <div className="page-container grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          <div className="grid content-start gap-4">
            <p className="eyebrow">Reach us directly</p>
            <h2
              id="contact-details-heading"
              className="font-display text-3xl leading-tight font-semibold tracking-[-0.025em]"
            >
              Contact details
            </h2>

            <div className="mt-2 grid gap-3">
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="group flex items-center gap-4 rounded-2xl border border-border/90 bg-card p-5 shadow-soft transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-lift focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none motion-reduce:transform-none motion-reduce:transition-none"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                  <Mail className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    Email
                  </span>
                  <span className="mt-0.5 block truncate text-base font-semibold text-foreground">
                    {siteConfig.contact.email}
                  </span>
                </span>
                <ArrowUpRight
                  className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                  aria-hidden="true"
                />
              </a>

              <div className="flex items-center gap-4 rounded-2xl border border-border/90 bg-card p-5 shadow-soft">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <MapPin className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    Based in
                  </span>
                  <span className="mt-0.5 block text-base font-semibold text-foreground">
                    {siteConfig.contact.location}
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-border/90 bg-card p-5 shadow-soft">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-warning-soft text-warning">
                  <MessageCircle className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    Follow along
                  </p>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
                    <a
                      href={siteConfig.social.x}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-sm text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      X (Twitter)
                    </a>
                    <a
                      href={siteConfig.social.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-sm text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      Instagram
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <Button asChild className="mt-2 w-fit">
              <a href={`mailto:${siteConfig.contact.email}`}>
                <Mail aria-hidden="true" />
                Email the team
              </a>
            </Button>
          </div>

          <div className="rounded-2xl border border-border/90 bg-card p-6 shadow-soft sm:p-8">
            <p className="eyebrow">Quick answers</p>
            <h2 className="mt-2 font-display text-3xl leading-tight font-semibold tracking-[-0.025em]">
              Before you write
            </h2>
            <dl className="mt-6 grid gap-6">
              {faqs.map((faq) => (
                <div key={faq.question} className="grid gap-1.5">
                  <dt className="font-display text-xl leading-snug tracking-[-0.01em] text-foreground">
                    {faq.question}
                  </dt>
                  <dd className="text-sm leading-relaxed text-muted-foreground">{faq.answer}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 border-t border-border pt-6">
              <p className="text-sm leading-relaxed text-muted-foreground">
                Not sure where to start?{' '}
                <Link
                  href="/become-a-seller"
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Learn how selling works
                </Link>{' '}
                or{' '}
                <Link
                  href="/listings"
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                  browse the listings
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
