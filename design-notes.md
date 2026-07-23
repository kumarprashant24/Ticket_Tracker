# Design Notes — Support Ticket Management System

## 1. Architecture overview

Monorepo-style layout at repository root:

```
support-ticket-system/
├── backend/          # Express + Prisma
├── frontend/         # React + Vite
├── docs & assessment markdown (root)
├── ai-prompts/
└── tool-specific/cursor-workflow/
```

**Style:** Clean **layered architecture** on the backend; **feature-oriented pages + shared components** on the frontend.

```mermaid
flowchart TB
    subgraph client [Frontend]
        Pages --> Hooks
        Hooks --> API_Client[api / services]
        API_Client --> TanStack[TanStack Query]
    end

    subgraph server [Backend]
        Routes --> Controllers
        Controllers --> Validators
        Controllers --> Services
        Services --> Repositories
        Repositories --> Prisma[Prisma Client]
        Prisma --> MySQL[(MySQL)]
    end

    TanStack -->|HTTP JSON| Routes
```

## 2. Backend layers

| Layer | Responsibility | Must not |
|-------|----------------|----------|
| **routes** | HTTP method + path, attach middleware | Business logic |
| **controllers** | Parse request, call service, map HTTP status | Direct Prisma calls |
| **validators** | Zod schemas + middleware | DB access |
| **services** | Business rules (state machine), orchestration | HTTP concerns |
| **repositories** | Prisma queries, mapping to domain types | Status transition rules |
| **middlewares** | Error handler, logger, validate | Feature logic |
| **config** | env, prisma client singleton | — |
| **types** | DTOs, domain enums | — |

### 2.1 Status state machine

Implemented in `TicketService` (or dedicated `TicketStatusService`):

- `canTransition(from, to): boolean`
- `changeStatus(ticketId, newStatus)` loads current status, validates, updates

Single source of truth shared by tests.

### 2.2 Error handling

- `AppError` with `statusCode`, `code`, `details`
- Global middleware maps:
  - Zod → 400 `VALIDATION_ERROR`
  - Prisma P2002 → 409 `DUPLICATE`
  - Prisma P2025 → 404 `NOT_FOUND`
  - Unknown → 500 `INTERNAL_ERROR`
- Winston or pino for request + error logging

### 2.3 Validation boundary

All write endpoints: `validate(schema)` middleware before controller.

## 3. Frontend architecture

| Area | Pattern |
|------|---------|
| Routing | React Router: `/`, `/tickets`, `/tickets/new`, `/tickets/:id`, `/tickets/:id/edit` |
| Server state | TanStack Query (cache, mutations, invalidation) |
| Forms | React Hook Form + Zod resolver |
| Layout | `MainLayout` with nav, outlet |
| API | `api/client.ts` (axios interceptors), `api/tickets.ts` |
| Types | Mirror API DTOs in `types/` |

### 3.1 UI composition

- **Presentational:** `Button`, `Input`, `Select`, `Badge`, `Spinner`, `EmptyState`, `ErrorAlert`
- **Feature:** `TicketTable`, `TicketForm`, `StatusSelect`, `CommentList`, `CommentForm`, `SearchBar`, `StatusFilter`

### 3.2 State and errors

- Query: `isLoading`, `isError`, `error` → dedicated UI components
- Mutations: on failure, surface `error.response.data.error.message` and field `details`

## 4. Cross-cutting concerns

| Concern | Approach |
|---------|----------|
| CORS | Express `cors` for Vite dev origin |
| Env | `dotenv` backend; `import.meta.env` frontend |
| Types | Shared enums as string unions in frontend |
| Pagination | Server-driven; client passes page/limit |
| Idempotency | Not required for assessment |

## 5. Security (internal app)

- No auth UI; validate `createdBy` / `assignedTo` reference existing users
- No secrets in repo; `.env.example` only
- Parameterized queries via Prisma (SQL injection safe)

## 6. Testing architecture

**Backend:** Jest + Supertest against real Express app; test DB with migrate + optional transaction rollback per test or truncate strategy.

**Frontend:** Vitest + React Testing Library for critical components (e.g. ticket form validation, empty state).

## 7. SOLID mapping

- **S:** Status machine isolated; repositories only persist
- **O:** New filters via repository query builder extension
- **L:** N/A (minimal inheritance)
- **I:** Narrow repository interfaces per aggregate
- **D:** Services depend on repository interfaces (TypeScript types / injectable repos for tests)

## 8. Deployment topology (reference)

```mermaid
flowchart LR
    Browser --> Vite_Build[Static build / Nginx]
    Vite_Build --> API[Node Express]
    API --> MySQL
```

Local dev: Vite proxy to `:3000` or separate ports with CORS.

---

See also: [data-model.md](./data-model.md), [api-contract.md](./api-contract.md), [ui-flow.md](./ui-flow.md).
