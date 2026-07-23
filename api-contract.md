# API Contract — Support Ticket Management System

**Base URL (development):** `http://localhost:3000`  
**API prefix:** `/api` (paths below are full paths from server root)

**Content-Type:** `application/json`

## 1. Response envelope

### Success

```json
{
  "success": true,
  "data": { }
}
```

### Success with pagination (list)

```json
{
  "success": true,
  "data": {
    "items": [],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 42,
      "totalPages": 5
    }
  }
}
```

### Error

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable summary",
    "details": [
      { "path": "title", "message": "Title is required" }
    ]
  }
}
```

## 2. HTTP status codes

| Code | Usage |
|------|--------|
| 200 | OK (GET, PUT, PATCH) |
| 201 | Created (POST ticket, POST comment) |
| 400 | Validation, invalid status transition, bad input |
| 404 | Ticket or user not found |
| 409 | Duplicate (e.g. email on internal user ops if added) |
| 500 | Unhandled server error |

## 3. Enums

**TicketPriority:** `LOW` | `MEDIUM` | `HIGH` | `URGENT`

**TicketStatus:** `OPEN` | `IN_PROGRESS` | `RESOLVED` | `CLOSED` | `CANCELLED`

## 4. Endpoints

### 4.1 Create ticket

`POST /api/tickets`

**Request body**

```json
{
  "title": "Cannot login",
  "description": "User reports 500 on login page",
  "priority": "HIGH",
  "status": "OPEN",
  "assignedTo": 2,
  "createdBy": 1
}
```

| Field | Required | Notes |
|-------|----------|--------|
| title | yes | |
| description | yes | |
| priority | yes | |
| status | yes | Typically `OPEN` on create |
| assignedTo | no | Must reference existing user |
| createdBy | yes | Must reference existing user |

**Response:** `201` + ticket object (with nested `creator`, `assignee` optional)

---

### 4.2 List tickets

`GET /api/tickets`

**Query parameters**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| search | string | — | Matches title or description |
| status | TicketStatus | — | Exact status filter |
| page | number | 1 | 1-based |
| limit | number | 10 | Max 100 |

**Example:** `GET /api/tickets?search=login&status=OPEN&page=1&limit=10`

**Response:** `200` + paginated list (summary fields per item: id, title, priority, status, assignee name, createdAt)

---

### 4.3 Get ticket details

`GET /api/tickets/:id`

**Response:** `200` + full ticket including:

- creator (`id`, `name`, `email`)
- assignee (nullable)
- comments[] ordered by `createdAt` asc, each with `author`

**Errors:** `404` if ticket not found

---

### 4.4 Update ticket

`PUT /api/tickets/:id`

**Request body** (status excluded — use PATCH status)

```json
{
  "title": "Updated title",
  "description": "Updated description",
  "priority": "MEDIUM",
  "assignedTo": 3
}
```

All fields required on PUT (full replace of updatable fields) **or** partial update documented as PATCH fields only on PUT with optional fields — **implementation choice:** partial PUT with at least one field (to be consistent in code).

**Planned:** Partial update allowed; at least one of `title`, `description`, `priority`, `assignedTo`.

**Response:** `200` + updated ticket

---

### 4.5 Change ticket status

`PATCH /api/tickets/:id/status`

**Request body**

```json
{
  "status": "IN_PROGRESS"
}
```

**Rules:** State machine (see requirements). Invalid transition → `400` with code `INVALID_STATUS_TRANSITION`.

**Response:** `200` + updated ticket

---

### 4.6 Add comment

`POST /api/tickets/:id/comments`

**Request body**

```json
{
  "message": "Called customer, waiting for reply",
  "createdBy": 1
}
```

**Response:** `201` + comment with author

**Errors:** `404` ticket not found; `400` validation

---

### 4.7 Health (optional, for ops)

`GET /api/health`

```json
{ "success": true, "data": { "status": "ok" } }
```

## 5. DTO shapes (TypeScript names)

| DTO | Purpose |
|-----|---------|
| `CreateTicketDto` | POST body |
| `UpdateTicketDto` | PUT body |
| `ChangeStatusDto` | PATCH status body |
| `CreateCommentDto` | POST comment body |
| `TicketListQueryDto` | GET query |
| `TicketResponse` | API ticket detail |
| `TicketListItemResponse` | List row |

## 6. Frontend integration

- Axios instance: `baseURL` = env `VITE_API_URL`
- TanStack Query keys: `['tickets', params]`, `['tickets', id]`
- Map API errors to toast / inline form errors from `error.details`

## 7. Assessment path mapping

Assessment lists `GET /tickets?search=&status=` — implemented as **`GET /api/tickets`** with same query params (documented in README).

---

**Approval note:** Confirm base path `/api/tickets` vs root `/tickets`. Recommendation: mount router at `/api/tickets` and document both in README for assessors.
