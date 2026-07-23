# Requirements Analysis — Support Ticket Management System

## 1. Purpose and scope

### 1.1 Purpose

Build an **internal** web application for creating, managing, updating, and tracking **support tickets**, with comments, assignment, search, filtering, and a strict ticket status lifecycle enforced on the server.

### 1.2 In scope

| Area | Requirement |
|------|-------------|
| Users | Stored in MySQL; seeded data only (no User CRUD UI) |
| Tickets | Full CRUD (create, read, update, list, detail), status changes, pagination |
| Comments | Add comments on a ticket; list via ticket detail |
| Search & filter | Query by text (`search`) and `status` |
| Backend | Layered architecture, validation, logging, global errors, integration tests |
| Frontend | Dashboard, lists, forms, detail, comments, loading/error/empty states, responsive UI |
| Data | Prisma + MySQL, migrations, seed |
| Quality | ESLint, Prettier, TypeScript, Zod on both tiers |

### 1.3 Out of scope

- User registration, login, or User management UI
- Role-based authorization (roles exist on `User` for future use; API may use a fixed “current user” from seed for `createdBy` / comments unless extended)
- Email notifications, attachments, SLA, external integrations
- Production deployment manifests (documented run instructions only)

### 1.4 Stakeholders and users

- **Support agents:** create/update tickets, change status, comment
- **Assignees:** tickets assigned via `assignedTo`
- **Assessors:** verify architecture, tests, and documentation

## 2. Functional requirements

### 2.1 Tickets

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-T1 | Create ticket with title, description, priority, status (initial status typically `Open`) | Must |
| FR-T2 | Update ticket fields (title, description, priority, assignment) | Must |
| FR-T3 | List tickets with pagination | Must |
| FR-T4 | Get single ticket with related data (creator, assignee, comments) | Must |
| FR-T5 | Change status only via dedicated endpoint with state machine rules | Must |
| FR-T6 | Search tickets (title/description) | Must |
| FR-T7 | Filter tickets by status | Must |

### 2.2 Comments

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-C1 | Add comment to ticket (`message`, `createdBy`) | Must |
| FR-C2 | Comments visible on ticket detail | Must |

### 2.3 Status state machine (backend authority)

| From | To (allowed) |
|------|----------------|
| Open | In Progress, Cancelled |
| In Progress | Resolved, Cancelled |
| Resolved | Closed |
| Any other transition | **400 Bad Request** |

Terminal states for transitions: `Closed` and `Cancelled` (no outbound transitions unless product later extends).

### 2.4 Frontend UX

| ID | Requirement |
|----|-------------|
| FR-UI1 | Dashboard with summary / entry to ticket list |
| FR-UI2 | Ticket list with search, status filter, pagination |
| FR-UI3 | Create and edit ticket forms with Zod + React Hook Form |
| FR-UI4 | Ticket detail: metadata, status update, comments |
| FR-UI5 | Loading, error, and empty states |
| FR-UI6 | Responsive layout (mobile-friendly) |

## 3. Non-functional requirements

| ID | Category | Requirement |
|----|----------|-------------|
| NFR-1 | Stack | React 19, Vite, TanStack Query, Express, Prisma, MySQL |
| NFR-2 | Architecture | Controllers → services → repositories; no business logic in routes |
| NFR-3 | Validation | Zod on API boundary; invalid requests never hit DB writes |
| NFR-4 | API | REST, consistent JSON envelope, correct HTTP codes |
| NFR-5 | Testing | Jest + Supertest integration tests for listed scenarios |
| NFR-6 | Observability | Structured/request logging on backend |
| NFR-7 | Maintainability | ESLint, Prettier, shared types/DTOs where appropriate |

## 4. Data requirements

### 4.1 Entities

- **User:** `id`, `name`, `email`, `role`
- **Ticket:** `id`, `title`, `description`, `priority`, `status`, `assignedTo`, `createdBy`, `createdAt`, `updatedAt`
- **Comment:** `id`, `ticketId`, `message`, `createdBy`, `createdAt`

### 4.2 Relationships

- User 1—* Ticket (`createdBy`)
- User 1—* Ticket (`assignedTo`, optional FK)
- Ticket 1—* Comment

### 4.3 Seed

- Multiple users (e.g. admin, agent, assignee) for realistic `createdBy` / `assignedTo` / comments

## 5. Validation rules

| Field | Rules |
|-------|--------|
| title | Required, non-empty string, max length (e.g. 200) |
| description | Required, non-empty string |
| priority | Required enum (e.g. `LOW`, `MEDIUM`, `HIGH`, `URGENT`) |
| status | Required on create/update where applicable; enum aligned with state machine |
| comment message | Required, non-empty |

## 6. API surface (summary)

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/tickets` | Create |
| GET | `/tickets` | List (`search`, `status`, pagination) |
| GET | `/tickets/:id` | Detail |
| PUT | `/tickets/:id` | Update (not status) |
| PATCH | `/tickets/:id/status` | Status transition |
| POST | `/tickets/:id/comments` | Add comment |

## 7. Testing requirements (integration)

- Create ticket
- Update ticket
- Valid status transitions (state machine)
- Invalid status change → 400
- Comment API
- Search
- Filter by status

## 8. Documentation and assessment artifacts

All listed markdown files, `ai-prompts/`, and `tool-specific/cursor-workflow/` per assessment brief.

## 9. Assumptions and decisions (for approval)

1. **Authentication:** Not specified in stack; use **seed user ID** via header `X-User-Id` or query/body `createdBy` on create/comment for demo/internal use, documented in README. (Alternative: hardcode default user in dev only.)
2. **Status on create:** Default `OPEN` if omitted; only `OPEN` allowed on create (recommended).
3. **PUT /tickets/:id:** Does not change `status` (status only via PATCH).
4. **Pagination:** `page` (1-based), `limit` (default 10, max 100).
5. **Search:** Case-insensitive match on `title` OR `description` (MySQL `LIKE` or Prisma `contains` with mode).
6. **API prefix:** `/api/v1` optional; assessment lists `/tickets` — use **`/api/tickets`** or root `/tickets` consistently (recommended: `/api/tickets` for future versioning).

## 10. Risks and mitigations

| Risk | Mitigation |
|------|------------|
| MySQL not available in CI | Document Docker Compose; tests use `DATABASE_URL` test DB |
| No auth | Document trust boundary; validate `createdBy` exists |
| Large assessment scope | Incremental implementation plan with compile/test gates |

## 11. Acceptance alignment

Detailed checklist: [acceptance-criteria.md](./acceptance-criteria.md) (to be finalized in sync with implementation).

---

**Approval:** Reply with approval or requested changes to assumptions (especially auth and API prefix). After approval, implementation proceeds per [implementation-plan.md](./implementation-plan.md).
