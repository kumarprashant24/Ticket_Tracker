# Implementation Plan — Support Ticket Management System

## Folder structure

### Repository root

```
.
├── README.md
├── PLANNING-PHASE.md
├── requirements-analysis.md
├── acceptance-criteria.md
├── implementation-plan.md          # this file
├── design-notes.md
├── data-model.md
├── api-contract.md
├── ui-flow.md
├── test-strategy.md
├── test-results.md                 # filled after test run
├── debugging-notes.md
├── code-review-notes.md
├── review-fixes.md
├── pr-description.md
├── reflection.md
├── final-ai-usage-summary.md
├── candidate-info.md
├── tool-workflow.md
├── ai-prompts/
│   ├── planning.md
│   ├── design.md
│   ├── implementation.md
│   ├── testing.md
│   ├── debugging.md
│   ├── code-review.md
│   └── documentation.md
├── tool-specific/
│   └── cursor-workflow/
│       ├── project-context.md
│       ├── spec.md
│       ├── tasks.md
│       ├── acceptance-criteria.md
│       └── cursor-rules-or-instructions.md
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── jest.config.ts
│   ├── .env.example
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.ts
│   └── src/
│       ├── index.ts
│       ├── app.ts
│       ├── config/
│       │   ├── env.ts
│       │   └── logger.ts
│       ├── database/
│       │   └── prisma.ts
│       ├── types/
│       ├── utils/
│       │   └── app-error.ts
│       ├── validators/
│       │   └── ticket.validators.ts
│       ├── repositories/
│       │   ├── ticket.repository.ts
│       │   ├── comment.repository.ts
│       │   └── user.repository.ts
│       ├── services/
│       │   ├── ticket.service.ts
│       │   ├── ticket-status.service.ts
│       │   └── comment.service.ts
│       ├── controllers/
│       │   ├── ticket.controller.ts
│       │   └── comment.controller.ts
│       ├── middlewares/
│       │   ├── validate.middleware.ts
│       │   ├── error.middleware.ts
│       │   └── request-logger.middleware.ts
│       ├── routes/
│       │   ├── index.ts
│       │   └── ticket.routes.ts
│       └── tests/
│           ├── setup.ts
│           └── integration/
│               └── tickets.integration.test.ts
└── frontend/
    ├── package.json
    ├── vite.config.ts
    ├── tsconfig.json
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── index.html
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── index.css
        ├── api/
        │   ├── client.ts
        │   └── tickets.ts
        ├── types/
        │   └── ticket.ts
        ├── services/              # optional thin wrappers
        ├── hooks/
        │   └── useTickets.ts
        ├── contexts/              # e.g. current user from seed
        ├── utils/
        ├── layouts/
        │   └── MainLayout.tsx
        ├── components/
        │   ├── ui/
        │   └── tickets/
        ├── pages/
        │   ├── DashboardPage.tsx
        │   ├── TicketListPage.tsx
        │   ├── TicketDetailPage.tsx
        │   ├── CreateTicketPage.tsx
        │   └── EditTicketPage.tsx
        └── tests/
            └── TicketForm.test.tsx
```

## Development plan (incremental gates)

Each phase ends with **compile + smoke test** before the next.

### Phase 0 — Scaffold (approval gate)

- [x] Planning documents (this phase)
- [ ] Root README stub pointing to backend/frontend
- [ ] ESLint + Prettier both packages

### Phase 1 — Backend foundation

1. Init `backend/`: Express, TypeScript, dotenv, scripts (`dev`, `build`, `start`)
2. Prisma schema + initial migration
3. `config/env`, `database/prisma`, `app.ts`, health route
4. Global error + request logging middleware
5. **Gate:** `npm run build` succeeds

### Phase 2 — Backend domain

1. Repositories (User, Ticket, Comment)
2. Ticket status service (state machine)
3. Ticket + comment services
4. Zod validators + validate middleware
5. Controllers + routes per API contract
6. **Gate:** Manual curl/Postman smoke on MySQL with seed

### Phase 3 — Backend tests

1. Jest + Supertest setup, test `DATABASE_URL`
2. Integration tests: create, update, status, invalid status, comment, search, filter
3. **Gate:** `npm test` all green; record in `test-results.md`

### Phase 4 — Frontend foundation

1. Vite React 19 + TS + Tailwind + Router
2. Axios client + env
3. TanStack Query provider
4. MainLayout + routes
5. **Gate:** `npm run build` succeeds

### Phase 5 — Frontend features

1. Ticket list (pagination, search, filter)
2. Create / edit forms (RHF + Zod)
3. Detail page + status PATCH + comments
4. Dashboard (counts by status or recent tickets)
5. Loading / error / empty states
6. **Gate:** E2E manual walkthrough against running API

### Phase 6 — Frontend tests

1. RTL + Vitest for `TicketForm` or list empty state
2. **Gate:** `npm test` passes

### Phase 7 — Documentation & assessment artifacts

1. Complete README (MySQL, migrate, seed, run, test)
2. All assessment markdown files
3. `ai-prompts/*` with realistic iterative prompts
4. `tool-specific/cursor-workflow/*`
5. `docker-compose.yml` (optional MySQL for local dev)

### Phase 8 — Review pass

1. `code-review-notes.md`, `review-fixes.md`, `pr-description.md`, `reflection.md`, `final-ai-usage-summary.md`

## Estimated dependency order

```mermaid
flowchart LR
    P0[Phase 0 Plan] --> P1[Backend base]
    P1 --> P2[Backend API]
    P2 --> P3[Backend tests]
    P2 --> P4[Frontend base]
    P4 --> P5[Frontend features]
    P5 --> P6[Frontend tests]
    P3 --> P7[Docs]
    P6 --> P7
    P7 --> P8[Review]
```

## Commands checklist (post-implementation)

| Task | Command |
|------|---------|
| Install backend | `cd backend && npm install` |
| Migrate | `npx prisma migrate dev` |
| Seed | `npx prisma db seed` |
| Run API | `npm run dev` |
| Test API | `npm test` |
| Install frontend | `cd frontend && npm install` |
| Run UI | `npm run dev` |
| Test UI | `npm test` |

## Open items for approval

1. API prefix: `/api/tickets` (recommended) vs `/tickets`
2. `createdBy` on requests vs header `X-User-Id`
3. PUT semantics: full replace vs partial update (plan: partial with validation)
4. Docker Compose for MySQL in repo: **yes** (recommended for assessors)

---

**Next step after approval:** Execute Phase 1–8 in order.
