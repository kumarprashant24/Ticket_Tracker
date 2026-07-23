# Database Design — Support Ticket Management System

## 1. Technology

- **DBMS:** MySQL 8.x
- **ORM:** Prisma
- **Migrations:** `prisma migrate`
- **Seed:** `prisma db seed`

## 2. Entity-relationship diagram

```mermaid
erDiagram
    User ||--o{ Ticket : creates
    User ||--o{ Ticket : assigned
    User ||--o{ Comment : writes
    Ticket ||--o{ Comment : has

    User {
        int id PK
        string name
        string email UK
        enum role
    }

    Ticket {
        int id PK
        string title
        text description
        enum priority
        enum status
        int assignedTo FK "nullable"
        int createdBy FK
        datetime createdAt
        datetime updatedAt
    }

    Comment {
        int id PK
        int ticketId FK
        text message
        int createdBy FK
        datetime createdAt
    }
```

## 3. Prisma schema (planned)

```prisma
enum UserRole {
  ADMIN
  AGENT
  VIEWER
}

enum TicketPriority {
  LOW
  MEDIUM
  HIGH
  URGENT
}

enum TicketStatus {
  OPEN
  IN_PROGRESS
  RESOLVED
  CLOSED
  CANCELLED
}

model User {
  id              Int       @id @default(autoincrement())
  name            String
  email           String    @unique
  role            UserRole  @default(AGENT)

  createdTickets  Ticket[]  @relation("TicketCreatedBy")
  assignedTickets Ticket[]  @relation("TicketAssignedTo")
  comments        Comment[]

  @@map("users")
}

model Ticket {
  id          Int            @id @default(autoincrement())
  title       String         @db.VarChar(200)
  description String         @db.Text
  priority    TicketPriority
  status      TicketStatus   @default(OPEN)
  assignedTo  Int?
  createdBy   Int
  createdAt   DateTime       @default(now())
  updatedAt   DateTime       @updatedAt

  assignee    User?          @relation("TicketAssignedTo", fields: [assignedTo], references: [id], onDelete: SetNull)
  creator     User           @relation("TicketCreatedBy", fields: [createdBy], references: [id], onDelete: Restrict)
  comments    Comment[]

  @@index([status])
  @@index([createdBy])
  @@index([assignedTo])
  @@index([createdAt])
  @@map("tickets")
}

model Comment {
  id        Int      @id @default(autoincrement())
  ticketId  Int
  message   String   @db.Text
  createdBy Int
  createdAt DateTime @default(now())

  ticket    Ticket   @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  author    User     @relation(fields: [createdBy], references: [id], onDelete: Restrict)

  @@index([ticketId])
  @@map("comments")
}
```

## 4. Field specifications

### 4.1 User

| Column | Type | Constraints |
|--------|------|-------------|
| id | INT | PK, auto-increment |
| name | VARCHAR(255) | NOT NULL |
| email | VARCHAR(255) | NOT NULL, UNIQUE |
| role | ENUM | NOT NULL, default AGENT |

### 4.2 Ticket

| Column | Type | Constraints |
|--------|------|-------------|
| id | INT | PK |
| title | VARCHAR(200) | NOT NULL |
| description | TEXT | NOT NULL |
| priority | ENUM | NOT NULL |
| status | ENUM | NOT NULL, default OPEN |
| assignedTo | INT | NULL, FK → users.id |
| createdBy | INT | NOT NULL, FK → users.id |
| createdAt | DATETIME | NOT NULL |
| updatedAt | DATETIME | NOT NULL |

### 4.3 Comment

| Column | Type | Constraints |
|--------|------|-------------|
| id | INT | PK |
| ticketId | INT | NOT NULL, FK → tickets.id, CASCADE delete |
| message | TEXT | NOT NULL |
| createdBy | INT | NOT NULL, FK → users.id |
| createdAt | DATETIME | NOT NULL |

## 5. Indexes and query patterns

| Pattern | Index |
|---------|--------|
| Filter by status | `tickets(status)` |
| List by date | `tickets(createdAt)` |
| Ticket comments | `comments(ticketId)` |
| Lookup by email | `users(email)` UNIQUE |

## 6. Seed data (planned)

| User | email | role | Use |
|------|-------|------|-----|
| Admin User | admin@example.com | ADMIN | createdBy samples |
| Agent One | agent1@example.com | AGENT | default API user |
| Agent Two | agent2@example.com | AGENT | assignee |

Seed tickets: mix of statuses (within valid machine), priorities, assignments, and 1–2 comments on some tickets.

## 7. State machine (application layer)

Stored as `TicketStatus` enum; transitions validated in **service layer**, not DB triggers.

```
OPEN --> IN_PROGRESS --> RESOLVED --> CLOSED
  |            |
  +--> CANCELLED <--+
```

## 8. Migration strategy

1. Initial migration: all tables + enums
2. No destructive changes without new migration file
3. Test DB: migrate before Jest integration suite (or `prisma migrate deploy` in CI)

## 9. Environment

```env
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/support_tickets"
```

See backend `.env.example` after implementation.
