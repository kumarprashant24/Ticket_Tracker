# Support Ticket Management System

Internal application for creating, managing, updating, and tracking support tickets with comments, search, filters, and a strict backend status state machine.

## Tech stack

| Layer | Technologies |
|-------|----------------|
| Frontend | React 19, TypeScript, Vite, React Router, Axios, React Hook Form, Zod, Tailwind CSS, TanStack Query |
| Backend | Node.js, Express, TypeScript |
| Database | MySQL, Prisma ORM, migrations, seed |
| Testing | Jest + Supertest (API), Vitest + React Testing Library (UI) |
| Tooling | ESLint, Prettier, dotenv |

## Prerequisites

- Node.js 20+
- Docker (recommended for MySQL) or local MySQL 8

## MySQL setup

Start MySQL with Docker Compose from the repository root:

```bash
docker compose up -d
```

This creates database `support_tickets` and user `app` / `apppassword` on port `3306`.

## Environment variables

### Backend (`backend/.env`)

Copy from example:

```bash
cp backend/.env.example backend/.env
```

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | MySQL connection string |
| `PORT` | API port (default `3000`) |
| `NODE_ENV` | `development`, `test`, or `production` |
| `LOG_LEVEL` | `debug`, `info`, `warn`, `error` |

Example:

```env
DATABASE_URL="mysql://app:apppassword@localhost:3306/support_tickets"
PORT=3000
```

### Frontend (`frontend/.env` optional)

Vite proxies `/api` to `http://localhost:3000` in development. For a custom API host:

```env
VITE_API_URL=https://your-api-host
```

## Installation

```bash
cd backend && npm install
cd ../frontend && npm install
```

## Database migrations

```bash
cd backend
npx prisma generate
npx prisma migrate deploy
```

For local development with migration history:

```bash
npx prisma migrate dev
```

## Seed

```bash
cd backend
npx prisma db seed
```

Seeds users (`admin@example.com`, `agent1@example.com`, `agent2@example.com`) and sample tickets. The UI uses **Agent One** (`userId: 2`) as the default actor for `createdBy` on new tickets and comments.

## Run backend

```bash
cd backend
npm run dev
```

API base: `http://localhost:3000/api`

| Method | Path |
|--------|------|
| POST | `/api/tickets` |
| GET | `/api/tickets?search=&status=&page=&limit=` |
| GET | `/api/tickets/:id` |
| PUT | `/api/tickets/:id` |
| PATCH | `/api/tickets/:id/status` |
| POST | `/api/tickets/:id/comments` |

## Run frontend

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173`.

## Testing

Backend (requires MySQL running and migrations applied):

```bash
cd backend
npm test
```

Frontend:

```bash
cd frontend
npm test
```

## Folder structure

```
backend/src/
  controllers/   HTTP handlers
  routes/        Express routers
  services/      Business logic & status state machine
  repositories/  Prisma data access
  middlewares/   Validation, logging, errors
  validators/    Zod schemas
  types/         API types
  config/        env, logger
  utils/         AppError, helpers
  database/      Prisma client
  tests/         Integration tests

frontend/src/
  components/    UI and ticket components
  pages/         Route pages
  layouts/       Main layout
  hooks/         Custom hooks
  api/           Axios client & ticket API
  types/         Shared TS types
  contexts/      Current user context
  utils/         Status helpers, dates
```

## Status rules (backend enforced)

- `OPEN` → `IN_PROGRESS`, `CANCELLED`
- `IN_PROGRESS` → `RESOLVED`, `CANCELLED`
- `RESOLVED` → `CLOSED`
- All other transitions return **400**

## Documentation

Assessment and planning artifacts are in the repository root (`requirements-analysis.md`, `api-contract.md`, `ai-prompts/`, `tool-specific/cursor-workflow/`, etc.).
