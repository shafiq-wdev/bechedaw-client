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

Versions in `package.json` were pinned against the current npm registry on 2026-12-19; review before installing.

## Getting started

Requires Node.js 24+ and npm, plus a running MongoDB replica set (local single-node replica set or Atlas).

Dependencies are already installed; run `npm install` only after a clean clone or when the manifest changes.

```powershell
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

## Folder structure

```text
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

## Documentation

- [Requirements](../docs/requirements/project-requirements.md)
- [System architecture](../docs/architecture/system-architecture.md)
- [Database schema](../docs/database/database-schema.md)
- [Business rules](../docs/domain/business-rules.md)
- [API contract](../docs/api/api-contract.md)
- [Security rules](../docs/security/security-rules.md)
