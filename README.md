# Bechedaw.com — Client

Next.js (App Router) client for **Bechedaw.com**, a community buy/sell marketplace for pre-owned goods.

> **Status: structure scaffold only.** Dependencies are installed (see `package-lock.json`); `typecheck`, `lint` and the production `build` pass. No business features are implemented yet. Feature work follows the [implementation roadmap](../docs/development/implementation-roadmap.md) after the P0 open questions are answered.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript (strict)
- Tailwind CSS v4 (`@tailwindcss/postcss`) with shadcn/ui-ready structure
- Planned per phase: BetterAuth + JWT (Phase 2), shadcn/ui + Motion primitives (Phase 1), TanStack Query, React Hook Form + Zod, Playwright E2E

Versions in `package.json` were pinned against the current npm registry on 2026-12-19; review before installing.

## Getting started

Requires Node.js 24+ and npm.

Dependencies are already installed; run `npm install` only after a clean clone or when the manifest changes.

```powershell
Copy-Item .env.example .env.local
npm run dev
```

Open <http://localhost:3000>.

| Script                                    | Purpose                      |
| ----------------------------------------- | ---------------------------- |
| `npm run dev`                             | Start the Next.js dev server |
| `npm run build`                           | Production build             |
| `npm run start`                           | Serve the production build   |
| `npm run lint`                            | ESLint (flat config)         |
| `npm run typecheck`                       | TypeScript without emit      |
| `npm run format` / `npm run format:check` | Prettier                     |

## Environment variables

Copy `.env.example` to `.env.local` and fill the values.

- `NEXT_PUBLIC_*` values are exposed to the browser — never put secrets there.
- `BETTER_AUTH_SECRET`, `MONGODB_URI`, `GOOGLE_CLIENT_SECRET` are server-only.
- Full variable matrix: [system architecture §6.5](../docs/architecture/system-architecture.md#65-configuration--environment-variable-matrix).

## Folder structure

```text
client/
  public/                        # static assets
  e2e/                           # Playwright specs (Phase 8)
  src/
    app/
      layout.tsx                 # root layout
      page.tsx                   # placeholder home (replaced in Phase 1)
      globals.css                # Tailwind entry + theme tokens
      not-found.tsx              # 404 page
      unauthorized/page.tsx      # 403 page
      (public)/                  # home, listings, categories, about, contact, terms
      (auth)/                    # login, register
      dashboard/
        user/                    # buyer dashboard routes
        seller/                  # seller dashboard routes
        admin/                   # admin dashboard routes
      api/auth/[...all]/         # BetterAuth route handler (Phase 2)
    components/
      ui/                        # shadcn/ui primitives owned by the project
      layout/                    # navbar, footer, dashboard shell
      listings/                  # listing cards, filters, gallery
      orders/                    # order tables, timeline, status badges
      reviews/                   # star rating, review form/list
      charts/                    # analytics visualisations
      assistant/                 # Bechedaw Assistant chat UI
      shared/                    # EmptyState, ErrorState, skeletons, dialogs
    features/                    # hooks/queries per domain (auth, listings, orders, ...)
    lib/
      api/                       # fetch client + token provider
      auth/                      # BetterAuth client/server setup
      validations/               # Zod schemas mirrored from the API contract
      utils/                     # cn() and formatters
    config/                      # nav items, role routes, constants
    types/                       # shared TS types mirrored from server DTOs
```

Folders are created with `.gitkeep` files until their phase adds code.

## Phase map (client)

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

## Documentation

- [Requirements](../docs/requirements/project-requirements.md)
- [System architecture](../docs/architecture/system-architecture.md)
- [API contract](../docs/api/api-contract.md)
- [Design system notes](../docs/architecture/system-architecture.md#56-design-system-direction)
