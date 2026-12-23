<<<<<<< HEAD
# Bechedaw.com — Server

Express + MongoDB API for **Bechedaw.com**, a community buy/sell marketplace for pre-owned goods.

> **Status: structure scaffold only.** Dependencies are installed (see `package-lock.json`); `typecheck`, `build` and `lint` pass, and a Supertest smoke test of `/health`, `/api/v1`, CORS allowlisting and the error envelope passes. Only the health endpoints and base middleware exist; no domain endpoints or database models are implemented, and a live MongoDB connection has not been exercised yet. Feature work follows the [implementation roadmap](../docs/development/implementation-roadmap.md) after the P0 open questions are answered.

## Stack

- Node.js 24+, Express 5, TypeScript (strict, ESM / NodeNext)
- MongoDB via Mongoose (replica set or Atlas; transactions require a replica set)
- Zod for environment and request validation
- pino / pino-http for structured logging with redaction
- helmet, cors, express-rate-limit, jose (JWT verification via BetterAuth JWKS, Phase 2)
- Vitest + Supertest for tests (Phase 0+)
=======
# Bechedaw.com — Client

Next.js (App Router) client for **Bechedaw.com**, a community buy/sell marketplace for pre-owned goods.

> **Status: Phases 0–2 foundations implemented — design system & public shell (Phase 1) plus authentication foundation (Phase 2).** The Next.js structure, environment validation, original brand and design tokens, responsive navbar/footer, home page, static public pages, reusable UI/state components, API layer, shared form pattern, lazy BetterAuth server/client setup, email/password identity flows, JWT token endpoint and in-memory API client are in place. Dashboard routes/guards and business modules (live listings, orders, payments, reviews, assistant) are not implemented yet — they follow the [implementation roadmap](../docs/development/implementation-roadmap.md).

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript (strict)
<<<<<<< HEAD
- Tailwind CSS v4 (`@tailwindcss/postcss`) with shadcn/ui-ready structure
- Planned per phase: BetterAuth + JWT (Phase 2), shadcn/ui + Motion primitives (Phase 1), TanStack Query, React Hook Form + Zod, Playwright E2E
>>>>>>> a6d70235ce37421d0db1806f42cf5d695045fd4f
=======
- Tailwind CSS v4 (`@tailwindcss/postcss`) with CSS-first design tokens and owned shadcn/ui-style primitives on Radix UI
- Lucide React icons, Motion (`motion/react`) scroll reveals, Sonner toasts
- TanStack Query for client data (provider configured, ready for feature queries)
- React Hook Form + `@hookform/resolvers` + Zod 4 for all form validation
- BetterAuth 1.7.31 + MongoDB adapter + JWT plugin (`EdDSA`/Ed25519, remote JWKS)
- MongoDB driver 7.10.1 (shared database with Express; replica set required)
- Planned per phase: Playwright E2E (Phase 8)
>>>>>>> 921dae0 (Approved Architechture)

Versions in `package.json` were pinned against the current npm registry on 2026-12-19; review before installing.

## Getting started

<<<<<<< HEAD
<<<<<<< HEAD
Requires Node.js 24+ and npm, plus a running MongoDB replica set (local single-node replica set or Atlas).
=======
Requires Node.js 24+ and npm.
>>>>>>> a6d70235ce37421d0db1806f42cf5d695045fd4f

Dependencies are already installed; run `npm install` only after a clean clone or when the manifest changes.
=======
Requires Node.js 24+, npm, and a running MongoDB replica set (local single-node replica set or Atlas). BetterAuth and the Express API share `MONGODB_URI`/`MONGODB_DB_NAME`.
>>>>>>> 921dae0 (Approved Architechture)

```powershell
<<<<<<< HEAD
Copy-Item .env.example .env
npm run dev
```

- Liveness: <http://localhost:4000/health>
- Readiness (DB ping): <http://localhost:4000/health/ready>
- API root: <http://localhost:4000/api/v1>

| Script                                    | Purpose                                   |
| ----------------------------------------- | ----------------------------------------- |
| `npm run dev`                             | Start with `tsx watch`                    |
| `npm run build`                           | Compile TypeScript to `dist/`             |
| `npm run start`                           | Run the compiled server (`dist/index.js`) |
| `npm run lint`                            | ESLint (flat config)                      |
| `npm run typecheck`                       | TypeScript without emit                   |
| `npm run test` / `npm run test:watch`     | Vitest                                    |
| `npm run format` / `npm run format:check` | Prettier                                  |

## Environment variables

Copy `.env.example` to `.env`. `env.ts` validates configuration at startup and fails fast with a clear message. Empty optional values (e.g. `GEMINI_API_KEY=`) are treated as not configured.

- Required to boot: `MONGODB_URI` (others have development defaults in `env.ts`).
- `CLIENT_ORIGINS` is a comma-separated CORS allowlist.
- Full variable matrix: [system architecture §6.5](../docs/architecture/system-architecture.md#65-configuration--environment-variable-matrix).
- Never commit `.env` files or real credentials.
=======
Copy-Item .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. The Next.js app serves BetterAuth at `/api/auth/*`; the Express API runs separately on `NEXT_PUBLIC_API_BASE_URL`.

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

<<<<<<< HEAD
- `NEXT_PUBLIC_*` values are exposed to the browser — never put secrets there.
- `BETTER_AUTH_SECRET`, `MONGODB_URI`, `GOOGLE_CLIENT_SECRET` are server-only.
- Full variable matrix: [system architecture §6.5](../docs/architecture/system-architecture.md#65-configuration--environment-variable-matrix).
>>>>>>> a6d70235ce37421d0db1806f42cf5d695045fd4f
=======
| Variable                       | Exposure | Rules                                                                                                                                               |
| ------------------------------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`          | Browser  | http(s) origin only (https in production), no path/query/hash. Must equal `BETTER_AUTH_URL`.                                                        |
| `NEXT_PUBLIC_API_BASE_URL`     | Browser  | http(s) URL ending in `/api/v1` (https in production), no credentials/query/hash.                                                                   |
| `NEXT_PUBLIC_PAYMENT_PROVIDER` | Browser  | `sslcommerz` or `stripe`.                                                                                                                           |
| `BETTER_AUTH_SECRET`           | Server   | At least 32 characters; encrypts BetterAuth data such as JWKS private keys. Never expose to the browser.                                            |
| `BETTER_AUTH_URL`              | Server   | http(s) origin (https in production) matching `NEXT_PUBLIC_APP_URL`. Used as BetterAuth base URL and JWT `iss`.                                     |
| `BETTER_AUTH_JWT_AUDIENCE`     | Server   | Non-empty, 1–200 chars, no whitespace. Must exactly match the Express server's `BETTER_AUTH_AUDIENCE`.                                              |
| `MONGODB_URI`                  | Server   | `mongodb://` or `mongodb+srv://` URI for the shared replica set; must include replica set options when using transactions.                          |
| `MONGODB_DB_NAME`              | Server   | 1–64 chars; forbidden characters are `/`, backslash, `.`, space, `"`, `$`, `*`, `<`, `>`, `:`, question mark. Must match the Express database name. |
| `GOOGLE_CLIENT_ID`             | Server   | Optional Google OAuth (`OQ-08`). Set both Google values to enable; leave both empty to disable.                                                     |
| `GOOGLE_CLIENT_SECRET`         | Server   | Secret; paired with `GOOGLE_CLIENT_ID`. Never expose to the browser.                                                                                |

- `NEXT_PUBLIC_*` values are inlined into the browser bundle — never put secrets there.
- Public env is validated lazily by `src/lib/env.ts`; server BetterAuth env by `src/lib/auth/server-env.ts` (on first auth request, so `next build` does not require runtime secrets). Errors list only variable names.
- `generateMetadata` in `src/app/layout.tsx` tolerates missing/invalid public env so production builds succeed when `NEXT_PUBLIC_*` values are only injected at deploy time; when present, `metadataBase`/OpenGraph URL use `NEXT_PUBLIC_APP_URL`.
- Navbar auth controls (`NavbarAccount`) are loaded with `next/dynamic(..., { ssr: false })` so `auth-client.ts` (which reads public env at module scope) is never evaluated during prerendering.
- The Express server needs its own matching `MONGODB_URI`/`MONGODB_DB_NAME`, `BETTER_AUTH_JWKS_URL` pointing at `<BETTER_AUTH_URL>/api/auth/jwks`, `BETTER_AUTH_ISSUER=<BETTER_AUTH_URL>` and `BETTER_AUTH_AUDIENCE=<BETTER_AUTH_JWT_AUDIENCE>`.
- Full variable matrix: [system architecture §16](../docs/architecture/system-architecture.md#16-environment--configuration-matrix).

## Frontend foundation (Phase 1)

- **Design direction:** warm editorial community marketplace — paper `#f7f4ed` canvas, pine `#123f35` primary, terracotta `#ad4824` accent (AA-verified) and marigold `#e3b04b` highlight on dark surfaces. Solid tonal surfaces only (no colour gradients), pill buttons, rounded cards, visible focus rings, reduced-motion support. Tokens, type scale, contrast checks and conventions: [design tokens](../docs/design-tokens.md).
- **Typography:** Fraunces (`--font-fraunces`) for display/headlines and DM Sans (`--font-dm-sans`) for body, loaded with `next/font/google` in `src/app/layout.tsx`.
- **Public shell** (`src/app/(public)/layout.tsx`): sticky translucent Navbar, main landmark with skip link (`#main-content`) and pine Footer.
  - **Navbar:** brand logo, primary links (Home, Browse Listings, Categories, About Us, Contact) with active states, compact search pill, auth-aware account menu (Log in/Register for guests; avatar dropdown with Dashboard, My Orders, My Listings for sellers, Profile Settings and Log out when signed in) and a mobile Sheet with search, links and account actions.
  - **Footer:** brand/description, contact placeholders, X and Instagram icons, Explore/Company links, and a newsletter preview form.
- **Pages:** home (`/`), `/listings` (server-rendered search/category shell with empty state), `/categories`, `/about`, `/contact`, `/become-a-seller`, `/login` and `/register` (preview shells inside the split-screen `(auth)` layout), plus `not-found.tsx` (404) and `/unauthorized` (403). `/login` and `/register` intentionally ship no non-functional forms yet.
- **Home page:** hero with original SVG illustration (`HeroArt`), popular categories, featured listing previews, four-step "How it works", five trust pillars and seller CTA. Preview content lives in `src/config/home.ts`; category tiles and listing cards are labelled illustrative/preview, and testimonials/metrics are omitted until an approved data source exists.
- **Reusable components:**
  - Owned UI primitives (`src/components/ui/`): `button`, `badge`, `card`, `input`, `label`, `textarea`, `select`, `form`, `sheet`, `dialog`, `dropdown-menu`, `tabs`, `table`, `tooltip`, `separator`, `skeleton`, `sonner`.
  - Listings (`src/components/listings/`): `ProductCard` (+ `ProductCardSkeleton`), `ProductGrid`, `CategoryGrid`; cards use `next/image` for Cloudinary URLs (configured in `next.config.ts`) or a tone-matched illustration when no image exists.
  - Shared states (`src/components/shared/`): `EmptyState`, `ErrorState`, `LoadingState`/`Spinner`, `FormAlert`, `RouteError`, `PageHero`, `StatusPage`, `HeroArt`, `MotionReveal`.
  - Auth shell (`src/components/auth/auth-placeholder.tsx`) shared by the login/register preview pages.
- **Route states:** `src/app/(public)/loading.tsx`, `src/app/(public)/error.tsx`, `src/app/error.tsx`, `not-found.tsx` and `/unauthorized` reuse the shared loading/error/status components.
- **Providers** (`src/components/providers/`): TanStack Query client (stale time 60s, retry 1, no refetch on focus), Radix Tooltip provider and Sonner Toaster.
- **API layer** (`src/lib/api/`):
  - `client.ts`: authenticated Express client (Bearer token, single refresh/retry on 401, auth-cleared event, login redirect); re-exports the shared error types.
  - `server.ts`: `publicApiGet` for public `/api/v1/*` server fetches — never reads cookies/auth, uses canonical envelopes and typed errors, supports `revalidate`/`tags`.
  - `shared.ts`: URL/query builder, envelope parsing, network error mapping; `errors.ts`: `ApiError`/`isApiError`.
  - `form-errors.ts`: `getApiErrorMessage`, `applyApiErrorToForm` and `getRootFormError` map server `details` onto React Hook Form fields and the banner at `errors.root.server.message`.
- **Forms & validation:** `src/lib/forms/use-app-form.ts` exports `useAppForm` (`mode: 'onTouched'`, re-validate on change, focus first invalid field) and `createFormResolver(schema)`. Newsletter validation lives in `src/lib/validations/newsletter.ts` and reuses the shared `emailSchema`. The footer newsletter form validates, resets and shows an honest "not live yet" toast — it sends/stores nothing and carries a visible "Preview only" note.
- **Utilities:** `lib/utils/format.ts` (`formatCurrency` in BDT, `formatDate`, `formatDateTime`, `formatRelativeTime`, `formatCompactNumber`, `getInitials`, `truncateText`) and `lib/utils/tones.ts` for static category tone classes; nav/site/home config in `src/config/`.

### Placeholder content to confirm

- Contact details (`hello@bechedaw.com`, Dhaka, Bangladesh) and social URLs (`x.com/bechedaw`, Instagram) are placeholders in `src/config/site.ts`.
- A Terms footer link/page is intentionally omitted pending `OQ-28`.
- Home category tiles and featured listings are preview content until the live catalogue endpoints are wired (Phase 4).
- Without MongoDB available, `/api/auth/get-session` returns 500 in local dev and the navbar simply falls back to guest controls.

## Authentication architecture

- **BetterAuth server config** (`src/lib/auth/auth.ts`): created lazily and cached on `globalThis` (retries after failed init); awaits the shared cached `MongoClient` (`src/lib/db/mongo-client.ts`); `mongodbAdapter(db, { client, usePlural: true })` yields `users`, `accounts`, `sessions`, `verifications` and `jwkss` (the JWT plugin's `jwks` model pluralized by the adapter).
- **Route handler** (`src/app/api/auth/[...all]/route.ts`): mounts BetterAuth at `/api/auth/*` on the Next.js origin.
- **User fields**: `image` maps to `profileImage`; additional fields include `role`, `sellerStatus`, `isBanned`, `wishlist` (hidden from responses), `phone`, `address`, `businessName`, `businessDescription`. Server-managed fields (`sellerStatus`, `isBanned`, `wishlist`, ban audit fields) are never accepted from sign-up or profile updates. `role` may only be `user` or `seller` at registration (default `user`); seller registration sets `sellerStatus=pending`. Admin promotion happens only through trusted server/admin services (not yet implemented).
- **Request hooks** (`hooks.before` on `/sign-up/email`, `/sign-in/email`, `/update-user`, `/change-password`, `/reset-password`): strict allowlists reject unknown/protected fields with `400 FIELD_NOT_ALLOWED`; body normalization trims/lowercases email, validates profile fields and clears optional fields; password policy is 6–128 characters with at least one uppercase and one lowercase letter. Database create/update hooks enforce server-managed authorization fields even if a request bypasses the hook.
- **JWT plugin**: EdDSA/Ed25519 issuer `BETTER_AUTH_URL`, audience `BETTER_AUTH_JWT_AUDIENCE`, 15-minute TTL, subject = BetterAuth user id (MongoDB ObjectId hex string), `definePayload` returns `{}` so claims are only `iss`, `aud`, `sub`, `iat`, `exp`; `disableSettingJwtHeader: true` (no `set-auth-jwt` header).
- **Sessions**: database-backed 7-day expiry, 1-day update age, cookie cache disabled; HttpOnly, `SameSite=Lax`, `Path=/`, `Secure` in production, no cross-subdomain cookies; `trustedOrigins` restricted to `BETTER_AUTH_URL`. Sign-out revokes the server session and clears the cookie.
- **Browser client** (`src/lib/auth/auth-client.ts`): BetterAuth client plus `jwtClient()` for the canonical token fetch.
- **Token store** (`src/lib/auth/token-store.ts`): keeps the JWT in memory only (`getToken`, `setToken`, `clearToken`, `refreshToken`); `refreshToken()` calls same-origin `GET /api/auth/token` (10s timeout, JSON validated), single-flight, with a generation guard so logout/clear discards stale in-flight results; tokens near expiry (30s skew) are treated as stale. No `localStorage`, `sessionStorage` or readable cookies.
- **API client** (`src/lib/api/client.ts`): `apiRequest`/`apiClient` call Express at `NEXT_PUBLIC_API_BASE_URL`, send `Authorization: Bearer <token>` by default, omit cookies, parse `{ success, data, meta? }` envelopes and throw typed `ApiError` (`status`, `code`, `message`, `details`, `requestId`; network failure `NETWORK_ERROR`; malformed response `INVALID_RESPONSE`). On a missing/expiring token it refreshes first; on `401` it refreshes once and retries once; `403` never triggers refresh. Persistent auth failure clears the token, dispatches `bechedaw:auth-cleared` and redirects to `/login?next=<internal path>`. Auth can be skipped with `auth: false` for public endpoints.
- **Redirect helpers** (`src/lib/auth/redirects.ts`): `sanitizeNextPath` accepts only same-origin absolute paths (rejects `//`, backslashes, control characters, `/login`, `/register`); role dashboards: admin → `/dashboard/admin`, seller → `/dashboard/seller`, user → `/dashboard/user`.
- **Validation schemas** (`src/lib/validations/auth.ts`): register, login, profile update and change-password Zod schemas plus password/profile field rules mirrored from the API contract; `src/types/auth.ts` defines shared role/status types.
- **Optional Google auth**: enabled only when both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are configured; otherwise absent.
>>>>>>> 921dae0 (Approved Architechture)

## Folder structure

```text
<<<<<<< HEAD
server/
  src/
    index.ts                     # startup: DB connection, HTTP server, graceful shutdown
    app.ts                       # Express app: helmet, CORS, JSON, request id, logging, routes, errors
    config/
      env.ts                     # Zod-validated environment
      database.ts                # Mongoose connection helpers
    lib/
      logger.ts                  # pino logger + redaction
      app-error.ts               # AppError(statusCode, code, message, details?)
    middleware/
      request-context.ts         # X-Request-Id propagation
      not-found.ts               # 404 NOT_FOUND envelope
      error-handler.ts           # AppError / ZodError / INTERNAL_ERROR envelope
    routes/
      index.ts                   # /api/v1 router; domain modules mount here
    modules/
      health/                    # implemented: GET /health, GET /health/ready
      users/ sellers/ categories/ listings/ orders/ payments/
      reviews/ wishlist/ notifications/ assistant/ analytics/ uploads/
      README.md                  # module anatomy, boundaries and phase ownership
    scripts/                     # seed and maintenance scripts (Phase 3+)
    types/                       # shared server types
  tests/
    unit/ integration/ helpers/  # Vitest suites (Phase 0+)
```

Module boundaries and responsibilities are documented in [`src/modules/README.md`](src/modules/README.md) and [system architecture §6](../docs/architecture/system-architecture.md#6-backend-architecture-express).

## API conventions

- Success: `{ "data": ... }` (lists add `"meta": { page, limit, total, totalPages }`).
- Error: `{ "error": { "code", "message", "details"?, "requestId"? } }` using the codes in [API contract §5](../docs/api/api-contract.md).
- All domain endpoints live under `/api/v1`; BetterAuth endpoints live on the Next.js client under `/api/auth/*`.
- Request IDs come from `X-Request-Id` (if a safe value is supplied) or are generated, and are echoed in the response header.

## Phase map (server)

| Phase | Server scope                                                                             |
| ----- | ---------------------------------------------------------------------------------------- |
| 0     | This scaffold, DB connection, health endpoints, CI/deploy — **partially scaffolded now** |
| 2     | JWKS verification middleware, live-user loading, RBAC guards, `/me`                      |
| 3     | Profiles/uploads, seller applications, admin users/sellers, categories, seed script      |
| 4     | Seller listings, admin moderation, public catalogue query + search/pagination            |
| 5     | Orders + reservation, payment adapter + callbacks, order/transaction reads               |
| 6     | Fulfilment, reviews, wishlist, dashboards, admin operations, notifications/receipts      |
| 7     | AI assistant module, analytics aggregation pipelines                                     |
| 8     | Rate limits, redaction/validation audit, index and security verification                 |
| 9     | Optional feature backends, production config, release docs                               |
=======
client/
  components.json                # shadcn/ui generator config (owned primitives under src/components/ui)
  public/                        # static assets
  e2e/                           # Playwright specs (Phase 8)
  src/
    app/
      layout.tsx                 # fonts, metadata (env-tolerant), viewport, skip link, providers
      globals.css                # Tailwind v4 entry + design tokens + motion/reduced-motion rules
      icon.svg                   # favicon
      error.tsx                  # root error boundary
      not-found.tsx              # 404 status page
      unauthorized/page.tsx      # 403 status page
      api/auth/[...all]/route.ts # BetterAuth route handler (implemented)
      (public)/                  # public shell: navbar, main, footer
        layout.tsx, loading.tsx, error.tsx
        page.tsx                 # home
        listings/                # search/category shell (server-rendered, empty state)
        categories/, about/, contact/, become-a-seller/
      (auth)/                    # split-screen auth layout
        layout.tsx
        login/page.tsx, register/page.tsx   # preview shells
      dashboard/
        user/                    # buyer dashboard routes (Phase 3)
        seller/                  # seller dashboard routes (Phase 3)
        admin/                   # admin dashboard routes (Phase 3)
    components/
      ui/                        # owned shadcn/ui-style Radix primitives (button, card, sheet, form, ...)
      layout/                    # brand-logo, navbar, navbar-account, search-form, newsletter-form, footer
      listings/                  # product-card (+ skeleton), product-grid, category-grid
      shared/                    # empty/error/loading states, form-alert, route-error, page-hero, status-page, hero-art, motion-reveal
      auth/auth-placeholder.tsx  # shared login/register preview card
      providers/                 # query-provider, app-providers (Query + Tooltip + Toaster)
      orders/ reviews/ charts/ assistant/   # reserved for later phases
    config/                      # site.ts (site/contact/social), navigation.ts, home.ts (preview content)
    lib/
      api/                       # client.ts, server.ts (publicApiGet), shared.ts, errors.ts, form-errors.ts
      auth/
        auth.ts                  # BetterAuth server config, hooks, JWT plugin
        auth-client.ts           # browser BetterAuth + jwt client
        server-env.ts            # lazy server env validation
        token-store.ts           # in-memory JWT store + single-flight refresh
        redirects.ts             # safe next-path + dashboard redirect helpers
      db/mongo-client.ts         # cached shared MongoClient
      env.ts                     # validated public env + origin helpers
      forms/use-app-form.ts      # shared RHF hook + Zod resolver factory
      utils/                     # cn.ts, format.ts, tones.ts
      validations/               # auth.ts (auth/profile rules), newsletter.ts
    types/                       # auth.ts, listing.ts (ProductCardData view model)
```

Folders are created with `.gitkeep` files until their phase adds code.

## Phase map (client)

<<<<<<< HEAD
| Phase | Client scope                                                                 |
| ----- | ---------------------------------------------------------------------------- |
| 0     | This scaffold, environment config, CI/preview deployment                     |
| 1     | Brand tokens, UI primitives, navbar/footer, home and static pages            |
| 2     | BetterAuth, login/register, token client, role-aware guards                  |
| 3     | Dashboard shell, profiles, seller onboarding, admin users/sellers/categories |
| 4     | Seller listings + uploads, admin moderation, browse/search, listing details  |
| 5     | Checkout, payment redirect/result, buyer orders                              |
| 6     | Seller sales, reviews, wishlist, dashboards, admin operations, notifications |
| 7     | Bechedaw Assistant UI, analytics charts                                      |
| 8     | Accessibility/responsive/SEO polish, E2E smoke                               |
| 9     | Optional features, production config, README finalisation                    |
>>>>>>> a6d70235ce37421d0db1806f42cf5d695045fd4f
=======
| Phase | Client scope                                                                                                                                                                               |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 0     | Structure scaffold, environment config, CI/preview deployment (implemented)                                                                                                                |
| 1     | Brand tokens, UI primitives, navbar/footer, home and static pages, reusable states, API layer, shared form pattern (implemented; placeholder content noted above)                          |
| 2     | BetterAuth server/client, token endpoint, in-memory token store, API client, auth validation, redirects (implemented foundation); interactive login/register forms and route guards remain |
| 3     | Dashboard shell, profiles, seller onboarding, admin users/sellers/categories                                                                                                               |
| 4     | Seller listings + uploads, admin moderation, browse/search, listing details                                                                                                                |
| 5     | Checkout, payment redirect/result, buyer orders                                                                                                                                            |
| 6     | Seller sales, reviews, wishlist, dashboards, admin operations, notifications                                                                                                               |
| 7     | Bechedaw Assistant UI, analytics charts                                                                                                                                                    |
| 8     | Accessibility/responsive/SEO polish, Playwright E2E                                                                                                                                        |
| 9     | Optional features, production config, README finalisation                                                                                                                                  |
>>>>>>> 921dae0 (Approved Architechture)

## Documentation

- [Requirements](../docs/requirements/project-requirements.md)
- [System architecture](../docs/architecture/system-architecture.md)
<<<<<<< HEAD
- [Database schema](../docs/database/database-schema.md)
- [Business rules](../docs/domain/business-rules.md)
- [API contract](../docs/api/api-contract.md)
- [Security rules](../docs/security/security-rules.md)
=======
- [API contract](../docs/api/api-contract.md)
- [Authorization matrix](../docs/security/authorization-matrix.md)
- [Design tokens](../docs/design-tokens.md)
- [Design system notes](../docs/architecture/system-architecture.md#56-design-system-direction)
>>>>>>> a6d70235ce37421d0db1806f42cf5d695045fd4f
