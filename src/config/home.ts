import type { LucideIcon } from 'lucide-react';
import {
  Armchair,
  BadgeCheck,
  Bike,
  BookOpen,
  Camera,
  CreditCard,
  Laptop,
  ListChecks,
  PackageCheck,
  Shirt,
  Sparkles,
  Star,
  Store,
  UserRound,
  WashingMachine,
} from 'lucide-react';

export type CategoryTone = 'accent' | 'highlight' | 'sage' | 'pine';

export interface HomeCategory {
  readonly slug: string;
  readonly name: string;
  readonly description: string;
  readonly icon: LucideIcon;
  readonly tone: CategoryTone;
}

/** Illustrative category cards (HOME-09); wired to active categories in Phase 4. */
export const homeCategories: readonly HomeCategory[] = [
  {
    slug: 'electronics',
    name: 'Electronics',
    description: 'Gadgets, cameras and audio that still have plenty to give.',
    icon: Laptop,
    tone: 'sage',
  },
  {
    slug: 'furniture',
    name: 'Furniture',
    description: 'Well-made pieces ready for a new room.',
    icon: Armchair,
    tone: 'accent',
  },
  {
    slug: 'vehicles',
    name: 'Vehicles',
    description: 'Bikes, scooters and everyday rides.',
    icon: Bike,
    tone: 'highlight',
  },
  {
    slug: 'books',
    name: 'Books',
    description: 'Stories and study companions looking for their next reader.',
    icon: BookOpen,
    tone: 'pine',
  },
  {
    slug: 'fashion',
    name: 'Fashion',
    description: 'Clothing, shoes and accessories with more life to live.',
    icon: Shirt,
    tone: 'highlight',
  },
  {
    slug: 'home-appliances',
    name: 'Home Appliances',
    description: 'Reliable appliances for a simpler everyday routine.',
    icon: WashingMachine,
    tone: 'sage',
  },
];

/** Sample listing content shown on the Phase 1 home preview (HOME-05/HOME-06). */
export interface SampleListing {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly price: number;
  readonly currency: string;
  readonly category: string;
  readonly condition: string;
  readonly location: string;
  readonly icon: LucideIcon;
  readonly tone: CategoryTone;
  readonly isPreview: true;
}

export const sampleListings: readonly SampleListing[] = [
  {
    id: 'preview-film-camera',
    title: 'Vintage film camera kit',
    description: '35mm rangefinder with a 50mm lens, working meter and original strap.',
    price: 24500,
    currency: 'BDT',
    category: 'Electronics',
    condition: 'Like new',
    location: 'Dhanmondi, Dhaka',
    icon: Camera,
    tone: 'sage',
    isPreview: true,
  },
  {
    id: 'preview-armchair',
    title: 'Scandinavian armchair',
    description: 'Solid wood frame with a freshly cleaned oatmeal linen cover.',
    price: 15000,
    currency: 'BDT',
    category: 'Furniture',
    condition: 'Good',
    location: 'Gulshan, Dhaka',
    icon: Armchair,
    tone: 'accent',
    isPreview: true,
  },
  {
    id: 'preview-classics-set',
    title: 'Hardback classics set',
    description: 'Twelve classic novels in matching clothbound editions.',
    price: 2800,
    currency: 'BDT',
    category: 'Books',
    condition: 'Like new',
    location: 'Uttara, Dhaka',
    icon: BookOpen,
    tone: 'pine',
    isPreview: true,
  },
  {
    id: 'preview-city-bicycle',
    title: 'Compact city bicycle',
    description: 'Steel frame, seven gears and fresh tyres after a full service.',
    price: 21000,
    currency: 'BDT',
    category: 'Vehicles',
    condition: 'Good',
    location: 'Banani, Dhaka',
    icon: Bike,
    tone: 'highlight',
    isPreview: true,
  },
];

export interface HomeStep {
  readonly title: string;
  readonly description: string;
  readonly icon: LucideIcon;
}

/** Four-step explanation (HOME-08). */
export const homeSteps: readonly HomeStep[] = [
  {
    title: 'Create your account',
    description:
      'Join in a minute as a buyer, or register as a seller when you have things to list.',
    icon: UserRound,
  },
  {
    title: 'List or browse',
    description: 'Photograph and describe what you are selling, or search for something specific.',
    icon: Store,
  },
  {
    title: 'Check out securely',
    description: 'Complete your order through a verified payment flow with clear status updates.',
    icon: CreditCard,
  },
  {
    title: 'Receive and review',
    description:
      'Get your item, then leave a review to help the next buyer decide with confidence.',
    icon: PackageCheck,
  },
];

export interface HomeValue {
  readonly title: string;
  readonly description: string;
  readonly icon: LucideIcon;
  readonly wide?: boolean;
}

/** Trust pillars (HOME-10). Testimonials are intentionally omitted pending an approved source. */
export const homeValues: readonly HomeValue[] = [
  {
    title: 'Verified Sellers',
    description: 'Seller applications are reviewed by our team before a shop goes live.',
    icon: BadgeCheck,
  },
  {
    title: 'Moderated Listings',
    description: 'New and edited listings are checked so the catalogue stays useful and honest.',
    icon: ListChecks,
  },
  {
    title: 'Secure Payments',
    description: 'Payments are verified server-side before an order is confirmed.',
    icon: CreditCard,
  },
  {
    title: 'Community Reviews',
    description: 'Buyers can review delivered orders, giving others a clearer picture.',
    icon: Star,
    wide: true,
  },
  {
    title: 'AI Shopping Assistant',
    description:
      'Describe what you need in plain language and get suggestions grounded in real listings.',
    icon: Sparkles,
    wide: true,
  },
];
