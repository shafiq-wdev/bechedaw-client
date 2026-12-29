import { connection } from 'next/server';
import { Quote, Star } from 'lucide-react';
import { MotionReveal } from '@/components/shared/motion-reveal';
import { getHomeTestimonials } from '@/features/testimonials/api';
import { cn } from '@/lib/utils/cn';
import type { TestimonialDto } from '@/types/testimonial';

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return `${first}${last}`.toUpperCase();
}

/**
 * Customer testimonials (HOME-11) streamed from `GET /testimonials`.
 * The section renders only when testimonials are available, so an empty or
 * unavailable source leaves the homepage layout untouched.
 */
export async function TestimonialsSection() {
  await connection();

  let testimonials: TestimonialDto[] = [];

  try {
    testimonials = await getHomeTestimonials();
  } catch {
    return null;
  }

  if (testimonials.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="section-y border-t border-border/70"
    >
      <div className="page-container">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="eyebrow">Customer stories</p>
          <h2
            id="testimonials-heading"
            className="mt-2 font-display text-3xl leading-tight font-semibold tracking-[-0.025em] sm:text-4xl"
          >
            What buyers are saying
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Real feedback from people who found something worth a second look on Bechedaw.com.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((testimonial, index) => {
            const rating =
              typeof testimonial.rating === 'number' && Number.isFinite(testimonial.rating)
                ? Math.max(0, Math.min(5, Math.round(testimonial.rating)))
                : null;
            const subtitle = [testimonial.authorRole, testimonial.listingTitle]
              .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
              .join(' · ');

            return (
              <MotionReveal key={testimonial.id} delay={index * 0.06} className="h-full">
                <figure className="flex h-full flex-col gap-4 rounded-2xl border border-border/90 bg-card p-6 shadow-soft transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lift motion-reduce:transform-none motion-reduce:transition-none">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                      <Quote className="size-5" strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    {rating !== null ? (
                      <span
                        className="flex items-center gap-0.5"
                        aria-label={`Rated ${rating} out of 5`}
                      >
                        {Array.from({ length: 5 }, (_, starIndex) => (
                          <Star
                            key={starIndex}
                            className={cn(
                              'size-4',
                              starIndex < rating
                                ? 'fill-current text-highlight'
                                : 'text-border',
                            )}
                            strokeWidth={1.8}
                            aria-hidden="true"
                          />
                        ))}
                      </span>
                    ) : null}
                  </div>

                  <blockquote className="flex-1 text-sm leading-relaxed text-foreground/90">
                    “{testimonial.content}”
                  </blockquote>

                  <figcaption className="flex items-center gap-3 border-t border-border/70 pt-4">
                    <span
                      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-sm font-semibold text-primary"
                      aria-hidden="true"
                    >
                      {initials(testimonial.authorName)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {testimonial.authorName}
                      </p>
                      {subtitle.length > 0 ? (
                        <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
                      ) : null}
                    </div>
                  </figcaption>
                </figure>
              </MotionReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
