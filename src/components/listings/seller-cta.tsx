'use client';

import Link from 'next/link';
import { ArrowRight, Store, BadgeCheck, Star } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';

interface SellerCTAProps {
  className?: string;
}

/**
 * Call-to-action section encouraging users to start selling.
 * Uses Motion for scroll-triggered entrance animations and hover interactions.
 * Skips animation when the visitor prefers reduced motion.
 */
export function SellerCTA({ className }: SellerCTAProps = {}) {
  const reduceMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="seller-cta-heading"
      className="section-y bg-card/50 backdrop-blur-sm [&>*:first-child]:mt-0 [&>*:not(:first-child)]:mt-6"
    >
      <h2 id="seller-cta-heading" className="sr-only">
        Start your seller account
      </h2>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-72px' }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'max-w-3xl mx-auto py-12 px-4 sm:px-6',
          reduceMotion ? '' : 'opacity-0 transition-opacity duration-600'
        )}
      >
        <div className="grid sm:grid-cols-12 gap-8">
          <div className="sm:col-span-7">
            <p className="eyebrow text-sm text-muted-foreground uppercase tracking-wider">
              Turn your pre-loved items into someone else’s next favourite
            </p>
            <h3 className="mt-2 font-display text-2xl leading-[1.2] font-semibold tracking-[-0.025em] sm:text-3xl">
              Start your seller account
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Register with the &apos;Sell&apos; role. You&apos;ll get a seller dashboard for your shop and listings. Every seller application is reviewed before listings go live, so buyers know they&apos;re buying from verified sellers.
            </p>
          </div>

          <div className="sm:col-span-5 border-t border-border pt-6">
            <h3 className="font-display text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Why sell on Bechedaw?
            </h3>
            <ul className="grid gap-3 sm:grid-cols-2 text-sm leading-relaxed text-foreground">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Store className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <div>
                  <strong>Verified sellers</strong>
                  <p className="text-xs text-muted-foreground/60">
                    Applications reviewed by our team before going live
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary/10 text-secondary">
                  <BadgeCheck className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <div>
                  <strong>Moderated listings</strong>
                  <p className="text-xs text-muted-foreground/60">
                    Listings reviewed before publishing
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success/10 text-success">
                  <Star className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <div>
                  <strong>Community reviews</strong>
                  <p className="text-xs text-muted-foreground/60">
                    Buyer ratings and reviews on delivered orders
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </motion.div>
    </section>
  );
}