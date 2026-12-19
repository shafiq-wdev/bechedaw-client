# Server domain modules

Each domain folder will follow the same internal anatomy (introduced in the phase that owns it):

```text
modules/<domain>/
  <domain>.model.ts        # Mongoose schema/model (only after OQ approvals)
  <domain>.schemas.ts      # Zod request validation
  <domain>.service.ts      # Business rules + data access
  <domain>.serializer.ts   # DTO whitelists (never return raw documents)
  <domain>.routes.ts       # Express router
  __tests__/               # Unit/integration tests for the module
```

Rules (see `docs/architecture/system-architecture.md §6`):

- Routes validate input, call the module's service, and return the standard envelope.
- Modules never import another module's Mongoose model directly; they call its service.
- Authorization helpers live in `src/middleware/` (added in Phase 2); ownership checks live in the service.

| Folder          | Phase | Responsibility                                                              |
| --------------- | ----- | --------------------------------------------------------------------------- |
| `health`        | 0     | Liveness/readiness endpoints (implemented)                                  |
| `uploads`       | 3     | Signed upload URLs, public vs private media                                 |
| `sellers`       | 3     | Seller applications, approve/reject, promotion                              |
| `categories`    | 3     | Category CRUD, delete guard                                                 |
| `users`         | 3     | Profiles, admin user management, ban/unban                                  |
| `listings`      | 4     | Seller listing CRUD, admin moderation, public search/filter/sort/pagination |
| `orders`        | 5     | Order creation, reservation, fulfilment transitions                         |
| `payments`      | 5     | Provider adapter, initiation, callbacks, refunds, transactions              |
| `reviews`       | 6     | Review eligibility, submission, admin moderation                            |
| `wishlist`      | 6     | Saved listings                                                              |
| `notifications` | 6     | In-app notifications (pending `OQ-24`)                                      |
| `assistant`     | 7     | Grounded Bechedaw Assistant                                                 |
| `analytics`     | 6–7   | Dashboard overview and analytics aggregation pipelines                      |
