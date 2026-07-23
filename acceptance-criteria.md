# Acceptance Criteria — Support Ticket Management System

## Planning approval

- [ ] Stakeholder approves [requirements-analysis.md](./requirements-analysis.md) assumptions
- [ ] Stakeholder approves [api-contract.md](./api-contract.md) paths and envelopes
- [ ] Stakeholder approves [data-model.md](./data-model.md) schema

## Tech stack

- [ ] React 19, TypeScript, Vite, React Router, Axios, RHF, Zod, Tailwind, TanStack Query (frontend)
- [ ] Node.js, Express, TypeScript (backend)
- [ ] MySQL + Prisma + migrations + seed
- [ ] Jest + Supertest (backend); RTL (frontend)
- [ ] ESLint, Prettier, dotenv

## Backend structure

- [ ] Folders: `controllers`, `routes`, `services`, `repositories`, `middlewares`, `validators`, `types`, `config`, `utils`, `database`, `tests`

## Frontend structure

- [ ] Folders: `components`, `pages`, `layouts`, `hooks`, `services`, `api`, `types`, `utils`, `contexts`

## API

- [ ] `POST` create ticket
- [ ] `GET` list with pagination
- [ ] `GET` by id
- [ ] `PUT` update ticket
- [ ] `PATCH` status only
- [ ] `POST` comment
- [ ] `GET` with `search` and `status` query params
- [ ] Correct HTTP status: 200, 201, 400, 404, 500 (+ 409 if duplicate)

## Validation

- [ ] title, description, priority, status required where specified
- [ ] Invalid body never persists

## Status machine

- [ ] Open → In Progress
- [ ] In Progress → Resolved
- [ ] Resolved → Closed
- [ ] Open → Cancelled
- [ ] In Progress → Cancelled
- [ ] All other transitions → 400

## Frontend UX

- [ ] Dashboard, list, detail, create, edit
- [ ] Status update UI with API errors shown
- [ ] Comments section
- [ ] Search and status filter
- [ ] Loading, error, empty states
- [ ] Responsive layout

## Database

- [ ] Prisma schema matches entities and relationships
- [ ] Migration files committed
- [ ] Seed users (no User CRUD UI)

## Testing

- [ ] Integration: create, update, status machine, invalid status, comment, search, filter
- [ ] Tests pass (documented in test-results.md)

## Documentation

- [ ] README with install, MySQL, env, migrate, seed, run, test, structure
- [ ] All assessment markdown files present
- [ ] `ai-prompts/` populated
- [ ] `tool-specific/cursor-workflow/` populated

## Quality

- [ ] Repository + service pattern
- [ ] Consistent API response format
- [ ] No hardcoded secrets
