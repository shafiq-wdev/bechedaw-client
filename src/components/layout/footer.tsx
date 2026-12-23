import Link from 'next/link';
import { Mail, MapPin } from 'lucide-react';
import { BrandLogo } from '@/components/layout/brand-logo';
import { NewsletterForm } from '@/components/layout/newsletter-form';
import { footerCompanyLinks, footerExploreLinks } from '@/config/navigation';
import { siteConfig } from '@/config/site';

function XLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
    </svg>
  );
}

function InstagramLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

const footerLinkClass =
  'rounded-sm text-sm text-primary-foreground/72 transition-colors hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-highlight focus-visible:ring-offset-2 focus-visible:ring-offset-primary focus-visible:outline-none';

/** Public site footer (NAV-08–NAV-12). Terms link omitted pending OQ-28. */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-primary text-primary-foreground">
      <div className="page-container grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-12 lg:gap-10 lg:py-20">
        <div className="grid content-start gap-5 lg:col-span-4">
          <BrandLogo tone="inverse" />
          <p className="max-w-sm text-sm leading-relaxed text-primary-foreground/72">
            {siteConfig.description}
          </p>

          <ul className="grid gap-2 text-sm text-primary-foreground/75">
            <li>
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="inline-flex items-center gap-2 transition-colors hover:text-primary-foreground"
              >
                <Mail className="size-4 text-highlight" aria-hidden="true" />
                {siteConfig.contact.email}
              </a>
            </li>
            <li className="inline-flex items-center gap-2">
              <MapPin className="size-4 text-highlight" aria-hidden="true" />
              {siteConfig.contact.location}
            </li>
          </ul>

          <div className="flex items-center gap-2 pt-1">
            <a
              href={siteConfig.social.x}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Bechedaw on X"
              className="inline-flex size-10 items-center justify-center rounded-full border border-primary-foreground/15 text-primary-foreground/85 transition-colors hover:border-highlight/60 hover:bg-primary-foreground/10 hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-highlight focus-visible:ring-offset-2 focus-visible:ring-offset-primary focus-visible:outline-none"
            >
              <XLogo className="size-4" />
            </a>
            <a
              href={siteConfig.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Bechedaw on Instagram"
              className="inline-flex size-10 items-center justify-center rounded-full border border-primary-foreground/15 text-primary-foreground/85 transition-colors hover:border-highlight/60 hover:bg-primary-foreground/10 hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-highlight focus-visible:ring-offset-2 focus-visible:ring-offset-primary focus-visible:outline-none"
            >
              <InstagramLogo className="size-4" />
            </a>
          </div>
        </div>

        <div className="grid content-start gap-4 lg:col-span-2">
          <h2 className="text-xs font-semibold tracking-[0.16em] text-highlight uppercase">
            Explore
          </h2>
          <ul className="grid gap-2.5">
            {footerExploreLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={footerLinkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid content-start gap-4 lg:col-span-2">
          <h2 className="text-xs font-semibold tracking-[0.16em] text-highlight uppercase">
            Company
          </h2>
          <ul className="grid gap-2.5">
            {footerCompanyLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={footerLinkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid content-start gap-4 md:col-span-2 lg:col-span-4">
          <div className="grid gap-1.5">
            <h2 className="font-display text-2xl leading-tight tracking-[-0.015em]">
              Stay in the loop
            </h2>
            <p className="text-sm leading-relaxed text-primary-foreground/72">
              Occasional notes about new finds, seller tips and marketplace news.
            </p>
          </div>
          <NewsletterForm />
        </div>
      </div>

      <div className="border-t border-primary-foreground/12">
        <div className="page-container flex flex-col gap-2 py-6 text-xs text-primary-foreground/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Bechedaw.com. All rights reserved.</p>
          <p>Buy well. Sell simply. Keep good things in circulation.</p>
        </div>
      </div>
    </footer>
  );
}
