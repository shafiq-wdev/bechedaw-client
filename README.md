# Bechedaw.com - Client

Next.js (App Router) client for **Bechedaw.com**, a community buy/sell marketplace for pre-owned goods.

> **Status: Phases 0-2 foundations plus the live homepage.** The public shell, design system, reusable UI/states, API layer, shared form pattern, BetterAuth server/client setup, JWT token endpoint and in-memory API client are in place. The homepage streams active categories and featured listings from the Express API. Interactive auth forms, dashboards and the remaining business modules follow the [implementation roadmap](../docs/development/implementation-roadmap.md).

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript (strict)
- Tailwind CSS v4 (`@tailwindcss/postcss`) with CSS-first design tokens and owned shadcn/ui-style primitives on Radix UI
- Lucide React icons, Motion (`motion/react`) scroll reveals, Sonner toasts
- TanStack Query for client data (provider configured, ready for feature queries)
- React Hook Form + `@hookform/resolvers` + Zod 4 for all form validation
- BetterAuth 1.7.31 + MongoDB adapter + JWT plugin (`EdDSA`/Ed25519, remote JWKS)
- MongoDB driver 7.10.1 (shared database with Express; replica set required)
- Planned per phase: Playwright E2E (Phase 8)

## Getting started

Requires Node.js 24+, npm, and a running MongoDB replica set (local single-node replica set or Atlas) for BetterAuth. The Express API runs separately on `NEXT_PUBLIC_API_BASE_URL`.

```powershell
Copy-Item .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. The Next.js app serves BetterAuth at `/api/auth/*`.

| Script                                    | Purpose                      |
| ----------------------------------------- | ---------------------------- |
| `npm run dev`                             | Start the Next.js dev server |
| `npm run build`                           | Production build             |
| `npm run start`                           | Serve the production build   |
| `npm run lint`                            | ESLint (flat config)         |
| `npm run typecheck`                       | TypeScript without emit      |
| `npm run format` / `npm run format:check` | Prettier                     |

## Environment variables

Copy `.env.example` to `.env.local` (or `.env`, which Next.js also loads) and fill the values. Never commit real `.env*` files.

| Variable                       | Exposure | Rules                                                                                                               |
| ------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`          | Browser  | http(s) origin only (https in production), no path/query/hash. Must equal `BETTER_AUTH_URL`.                        |
| `NEXT_PUBLIC_API_BASE_URL`     | Browser  | http(s) URL ending in `/api/v1` (https in production), no credentials/query/hash.                                   |
| `NEXT_PUBLIC_PAYMENT_PROVIDER` | Browser  | `sslcommerz` or `stripe`.                                                                                           |
| `BETTER_AUTH_SECRET`           | Server   | At least 32 characters; encrypts BetterAuth data such as JWKS private keys. Never expose to the browser.            |
| `BETTER_AUTH_URL`              | Server   | http(s) origin (https in production) matching `NEXT_PUBLIC_APP_URL`. Used as BetterAuth base URL and JWT `iss`.     |
| `BETTER_AUTH_JWT_AUDIENCE`     | Server   | Must exactly match the Express server's `BETTER_AUTH_AUDIENCE`.                                                     |
| `MONGODB_URI`                  | Server   | `mongodb://` or `mongodb+srv://` URI for the shared replica set; must include replica set options for transactions. |
| `MONGODB_DB_NAME`              | Server   | Must match the Express database name.                                                                               |
| `GOOGLE_CLIENT_ID`             | Server   | Optional Google OAuth (`OQ-08`). Set both Google values to enable; leave both empty to disable.                     |
| `GOOGLE_CLIENT_SECRET`         | Server   | Secret; paired with `GOOGLE_CLIENT_ID`. Never expose to the browser.                                                |

- `NEXT_PUBLIC_*` values are inlined into the browser bundle - never put secrets there.
- Public env is validated lazily by `src/lib/env.ts`; server BetterAuth env by `src/lib/auth/server-env.ts` (on first auth request, so `next build` does not require runtime secrets). Errors list only variable names.
- `generateMetadata` in `src/app/layout.tsx` tolerates missing/invalid public env so production builds succeed when `NEXT_PUBLIC_*` values are only injected at deploy time.
- `NavbarAccount` is loaded via `next/dynamic(..., { ssr: false })` so `auth-client.ts` is never evaluated during prerendering.
- The Express server needs its own matching `MONGODB_URI`/`MONGODB_DB_NAME`, `BETTER_AUTH_JWKS_URL` pointing at `<BETTER_AUTH_URL>/api/auth/jwks`, `BETTER_AUTH_ISSUER=<BETTER_AUTH_URL>` and `BETTER_AUTH_AUDIENCE=<BETTER_AUTH_JWT_AUDIENCE>`.

## Homepage

The homepage (`src/app/(public)/page.tsx`) is server-rendered and loads live data through `publicApiGet` (`src/lib/api/server.ts`):

- **Popular categories (HOME-09):** `GET /categories` -> active categories mapped to `CategoryCardData` for `CategoryGrid` (`src/features/categories/`).
- **Featured listings (HOME-05-HOME-07):** `GET /listings/featured?limit=8` -> approved, featured public listings mapped to `ProductCardData` for `ProductGrid` (`src/features/listings/`).
- **Customer testimonials (HOME-11):** `GET /testimonials?page=1&limit=3` -> the homepage renders the testimonials section only when at least one testimonial is available and hides it on empty/error responses (`src/features/testimonials/`).
- **States:** each data section has its own Suspense boundary and handles empty/error states so API failures do not take down the hero or the rest of the page. Data sections call `connection()` so they render at request time and are never baked into a build-time shell.
- **Static sections:** hero (`HeroArt`, Start Selling / Explore Listings CTAs), four-step "How Bechedaw.com Works" (HOME-08), trust pillars (HOME-10) and animated seller CTA (HOME-12).
- **Cards:** `ProductCard` shows image or tone-matched fallback illustration, condition badge, category, seller location, title, short description, price and a View details link to `/listings/:id` (detail page pending Phase 4). `CategoryGrid` links to `/listings?category=<category id>` (browse page wiring pending Phase 4).

## Authentication architecture

- **BetterAuth server config** (`src/lib/auth/auth.ts`): created lazily and cached on `globalThis`; awaits the shared cached `MongoClient` (`src/lib/db/mongo-client.ts`); `mongodbAdapter(db, { client, usePlural: true })`.
- **Route handler** (`src/app/api/auth/[...all]/route.ts`): mounts BetterAuth at `/api/auth/*` on the Next.js origin.
- **User fields**: `image` maps to `profileImage`; additional fields include `role`, `sellerStatus`, `isBanned`, `wishlist` (hidden from responses), `phone`, `address`, `businessName`, `businessDescription`. Server-managed fields are never accepted from client profile input.
- **JWT plugin**: EdDSA/Ed25519 issuer `BETTER_AUTH_URL`, audience `BETTER_AUTH_JWT_AUDIENCE`, 15-minute TTL, subject = BetterAuth user id.
- **Browser client** (`src/lib/auth/auth-client.ts`): BetterAuth client plus `jwtClient()` for the canonical token fetch.
- **Token store** (`src/lib/auth/token-store.ts`): keeps the JWT in memory only (no localStorage/sessionStorage); single-flight refresh with a generation guard.
- **API client** (`src/lib/api/client.ts`): authenticated Express client with Bearer token, single refresh/retry on 401 and typed `ApiError`.
- **Redirect helpers** (`src/lib/auth/redirects.ts`): `sanitizeNextPath` and role dashboards (`/dashboard/admin`, `/dashboard/seller`, `/dashboard/user`).
- **Validation schemas** (`src/lib/validations/auth.ts`): register, login, profile update and change-password Zod schemas plus shared role/status types in `src/types/auth.ts`.

## Public pages and components

- **Design direction:** warm editorial community marketplace - paper `#f7f4ed` canvas, pine `#123f35` primary, terracotta `#ad4824` accent (AA-verified) and marigold `#e3b04b` highlight on dark surfaces. Solid tonal surfaces only, pill buttons, visible focus rings, reduced-motion support. See [design tokens](../docs/design-tokens.md).
- **Typography:** Fraunces (`--font-fraunces`) for display/headlines and DM Sans (`--font-dm-sans`) for body via `next/font/google` in `src/app/layout.tsx`.
- **Public shell** (`src/app/(public)/layout.tsx`): sticky `Navbar` with auth-aware account menu and mobile Sheet, skip link, `main` landmark and pine `Footer` with newsletter preview form.
- **Pages:** home (`/`), `/listings` (search/category shell with empty state), `/categories` (preview tiles), `/about`, `/contact`, `/become-a-seller`, `/login` and `/register` (preview shells inside the split-screen `(auth)` layout), plus `not-found.tsx` (404), `/unauthorized` (403) and error boundaries.
- **Reusable components:**
  - `src/components/ui/`: owned Radix-based primitives (`button`, `badge`, `card`, `input`, `label`, `textarea`, `select`, `form`, `sheet`, `dialog`, `dropdown-menu`, `tabs`, `table`, `tooltip`, `separator`, `skeleton`, `sonner`).
  - `src/components/listings/`: `ProductCard` (+ `ProductCardSkeleton`), `ProductGrid`, `CategoryGrid`.
  - `src/components/shared/`: `EmptyState`, `ErrorState`, `LoadingState`/`Spinner`, `FormAlert`, `RouteError`, `PageHero`, `StatusPage`, `HeroArt`, `MotionReveal`.
- **API layer:** `client.ts` (authenticated), `server.ts` (`publicApiGet` for public server reads), `shared.ts` (URL/query builder, envelope parsing, network error mapping), `errors.ts` (`ApiError`), `form-errors.ts` (map server `details` to RHF fields and root banner).
- **Utilities:** `lib/utils/format.ts` (BDT currency, dates, compact numbers, initials, truncation), `tones.ts` (static tone class maps), `category-presentation.ts` (category icon/tone lookup). Nav/site/home content config in `src/config/`.

## Placeholder content to confirm

- Contact details (`hello@bechedaw.com`, Dhaka, Bangladesh) and social URLs (`x.com/bechedaw`, Instagram) are placeholders in `src/config/site.ts`.
- A Terms footer link/page is intentionally omitted pending `OQ-28`.
- `/listings` (search/filter wiring), `/listings/[id]`, `/categories` and the footer newsletter remain preview shells; `/register?role=seller` is a preview link.
- Without MongoDB available, `/api/auth/get-session` fails in local dev and the navbar falls back to guest controls.

## Folder structure

```text
src/
  app/
    layout.tsx                 # fonts, metadata (env-tolerant), viewport, providers
    globals.css                # Tailwind v4 entry + design tokens + motion rules
    error.tsx, not-found.tsx, icon.svg
    unauthorized/page.tsx      # 403 status page
    api/auth/[...all]/route.ts # BetterAuth route handler
    (public)/                  # public shell: navbar, main, footer
      layout.tsx, loading.tsx, error.tsx
      page.tsx                 # homepage (live categories + featured listings)
      listings/, categories/, about/, contact/, become-a-seller/
    (auth)/                    # split-screen auth layout
      layout.tsx, login/page.tsx, register/page.tsx
    dashboard/                 # user/, seller/, admin/ routes (Phase 3)
  components/
    ui/                        # owned Radix/shadcn-style primitives
    layout/                    # brand-logo, navbar, navbar-account, search-form, newsletter-form, footer
    listings/                  # product-card (+ skeleton), product-grid, category-grid
    shared/                    # empty/error/loading states, form-alert, route-error, page-hero, status-page, hero-art, motion-reveal
    auth/auth-placeholder.tsx
    providers/                 # query-provider, app-providers
  config/                      # site.ts, navigation.ts, home.ts (steps/values + preview category config)
  features/
    categories/                # api.ts (GET /categories), mappers.ts
    listings/                  # api.ts (GET /listings/featured), mappers.ts
    home/components/           # streamed sections, skeletons, retryable error states
  lib/
    api/                       # client.ts, server.ts, shared.ts, errors.ts, form-errors.ts
    auth/                      # auth.ts, auth-client.ts, server-env.ts, token-store.ts, redirects.ts
    db/mongo-client.ts
    env.ts
    forms/use-app-form.ts
    utils/                     # cn.ts, format.ts, tones.ts, category-presentation.ts
    validations/               # auth.ts, newsletter.ts
  types/                       # auth.ts, listing.ts, category.ts
```

## Phase map

| Phase | Client scope                                                                                                                             |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 0     | Structure scaffold, environment config, CI/preview deployment                                                                            |
| 1     | Brand tokens, UI primitives, navbar/footer, static pages, reusable states, API layer, shared form pattern                                |
| 2     | BetterAuth server/client, token endpoint, in-memory token store, API client, auth validation, redirects (foundation), live homepage data |
| 3     | Dashboard shell, profiles, seller onboarding, admin users/sellers/categories                                                             |
| 4     | Seller listings + uploads, admin moderation, browse/search, listing details, categories page wiring                                      |
| 5     | Checkout, payment redirect/result, buyer orders                                                                                          |
| 6     | Seller sales, reviews, wishlist, dashboards, admin operations, notifications                                                             |
| 7     | Bechedaw Assistant UI, analytics charts                                                                                                  |
| 8     | Accessibility/responsive/SEO polish, Playwright E2E                                                                                      |
| 9     | Optional features, production config, README finalisation                                                                                |

## Documentation

- [Requirements](../docs/requirements/project-requirements.md)
- [System architecture](../docs/architecture/system-architecture.md)
- [API contract](../docs/api/api-contract.md)
- [Authorization matrix](../docs/security/authorization-matrix.md)
- [Design tokens](../docs/design-tokens.md)
- [Design system notes](../docs/architecture/system-architecture.md#56-design-system-direction)
