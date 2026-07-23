# UI Flow — Support Ticket Management System

## 1. Route map

| Route | Page | Purpose |
|-------|------|---------|
| `/` | Dashboard | Summary + quick links |
| `/tickets` | Ticket list | Search, filter, pagination |
| `/tickets/new` | Create ticket | Form submit → detail or list |
| `/tickets/:id` | Ticket detail | View, status change, comments |
| `/tickets/:id/edit` | Edit ticket | Update title, description, priority, assignee |

## 2. User journeys

### 2.1 Create ticket

```mermaid
sequenceDiagram
    actor User
    participant List as Ticket List
    participant Form as Create Form
    participant API as Backend API

    User->>List: Click "New ticket"
    List->>Form: Navigate /tickets/new
    User->>Form: Fill title, description, priority
    Form->>Form: Zod validate client-side
    Form->>API: POST /api/tickets
    alt success
        API-->>Form: 201
        Form->>User: Redirect to /tickets/:id
    else validation error
        API-->>Form: 400 + details
        Form->>User: Show field errors
    end
```

### 2.2 Update status

```mermaid
sequenceDiagram
    actor User
    participant Detail as Ticket Detail
    participant API as Backend API

    User->>Detail: Select new status (allowed only)
    Detail->>API: PATCH /api/tickets/:id/status
    alt valid transition
        API-->>Detail: 200
        Detail->>User: Refresh ticket + success
    else invalid
        API-->>Detail: 400 INVALID_STATUS_TRANSITION
        Detail->>User: Error message (no silent fail)
    end
```

### 2.3 Search and filter

1. User on `/tickets` types in search box (debounced).
2. User selects status from filter dropdown (optional "All").
3. List query refetches with `search`, `status`, `page=1`.
4. Empty result → EmptyState component.

### 2.4 Add comment

1. On detail page, user enters message in CommentForm.
2. POST comment with `createdBy` (from app context / seed user).
3. On success, invalidate ticket query; comment list updates.

## 3. Screen wireframes (logical)

### Dashboard

- Cards: count by status (OPEN, IN_PROGRESS, etc.)
- Table: 5 most recent tickets
- CTA: "View all tickets", "Create ticket"

### Ticket list

- Top: SearchBar + StatusFilter + "New ticket"
- Table: Title, Status badge, Priority, Assignee, Created
- Bottom: Pagination controls

### Ticket detail

- Header: title, status badge, priority
- Actions: Edit, status dropdown (only valid targets from current status)
- Meta: creator, assignee, dates
- Body: description
- Section: CommentList + CommentForm

## 4. Responsive behavior

- **Desktop:** sidebar or top nav; full table
- **Mobile:** stacked filters; table → card list; sticky "New ticket" FAB optional

## 5. Error and loading

| State | UI |
|-------|-----|
| Loading list | Skeleton or spinner in table area |
| List error | ErrorAlert + retry |
| Empty list | EmptyState + link to create |
| Detail 404 | "Ticket not found" + back to list |
| Mutation error | Inline alert with API message |

## 6. Frontend ↔ API mapping

| UI action | API |
|-----------|-----|
| Load list | `GET /api/tickets?...` |
| Load detail | `GET /api/tickets/:id` |
| Create | `POST /api/tickets` |
| Edit save | `PUT /api/tickets/:id` |
| Status | `PATCH /api/tickets/:id/status` |
| Comment | `POST /api/tickets/:id/comments` |

---

Aligned with [api-contract.md](./api-contract.md) and [design-notes.md](./design-notes.md).
