export const siteConfig = {
  name: 'Bechedaw.com',
  shortName: 'Bechedaw',
  tagline: 'Good things deserve a second home.',
  description:
    'A community marketplace for buying and selling pre-owned goods — with approved sellers, moderated listings and reviews from real buyers.',
  locale: 'en_US',
  contact: {
    email: 'hello@bechedaw.com',
    location: 'Dhaka, Bangladesh',
  },
  social: {
    x: 'https://x.com/bechedaw',
    instagram: 'https://instagram.com/bechedaw',
  },
} as const;

export type SiteConfig = typeof siteConfig;
