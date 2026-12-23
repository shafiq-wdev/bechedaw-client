import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { DM_Sans, Fraunces } from 'next/font/google';
import { AppProviders } from '@/components/providers/app-providers';
import { siteConfig } from '@/config/site';
import { getPublicEnv } from '@/lib/env';
import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
});

export function generateMetadata(): Metadata {
  // Public env is validated lazily (see `lib/env.ts`). Metadata should not fail
  // a production build when public variables are only injected at deploy time.
  let metadataBase: URL | undefined;
  let appUrl: string | undefined;
  try {
    appUrl = getPublicEnv().NEXT_PUBLIC_APP_URL;
    metadataBase = new URL(appUrl);
  } catch {
    metadataBase = undefined;
  }

  return {
    ...(metadataBase ? { metadataBase } : {}),
    title: {
      default: 'Bechedaw.com — Community Buy & Sell Marketplace',
      template: '%s · Bechedaw.com',
    },
    description: siteConfig.description,
    applicationName: siteConfig.name,
    keywords: ['marketplace', 'buy and sell', 'pre-owned', 'second-hand', 'community'],
    openGraph: {
      type: 'website',
      locale: siteConfig.locale,
      ...(appUrl ? { url: appUrl } : {}),
      siteName: siteConfig.name,
      title: 'Bechedaw.com — Community Buy & Sell Marketplace',
      description: siteConfig.description,
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Bechedaw.com — Community Buy & Sell Marketplace',
      description: siteConfig.description,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export const viewport: Viewport = {
  themeColor: '#f7f4ed',
  colorScheme: 'light',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${dmSans.variable} ${fraunces.variable}`}
    >
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <a
          href="#main-content"
          className="sr-only z-[100] rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to main content
        </a>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
