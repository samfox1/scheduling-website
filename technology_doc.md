# Technology Documentation

A comprehensive breakdown of the technologies, tools, and architectural decisions powering this scheduling website.

---

## Table of Contents

1. [Frontend](#frontend)
2. [Backend](#backend)
3. [Database](#database)
4. [Authentication & Authorization](#authentication--authorization)
5. [Scheduling & Calendar](#scheduling--calendar)
6. [Infrastructure & Deployment](#infrastructure--deployment)
7. [Testing](#testing)
8. [Developer Tooling](#developer-tooling)
9. [Third-Party Integrations](#third-party-integrations)
10. [Architecture Overview](#architecture-overview)

---

## Frontend

| Technology | Version | Purpose |
|---|---|---|
| **Next.js** | 14.x | React framework with App Router, SSR, and API routes |
| **React** | 18.x | UI component library |
| **TypeScript** | 5.x | Static typing for reliability and maintainability |
| **Tailwind CSS** | 3.x | Utility-first CSS framework for consistent styling |
| **shadcn/ui** | latest | Accessible, composable component primitives |
| **React Hook Form** | 7.x | Performant form state management |
| **Zod** | 3.x | Schema validation (shared with backend) |
| **date-fns** | 3.x | Lightweight date manipulation utilities |
| **Lucide React** | latest | Icon library |

### Key Frontend Patterns

- **App Router** — file-based routing with layouts, loading states, and error boundaries
- **Server Components** — data fetching at the server level to reduce client bundle size
- **Client Components** — interactive islands (calendar, modals, forms) marked with `"use client"`
- **Optimistic UI** — immediate feedback before server confirmation on bookings/cancellations

---

## Backend

| Technology | Version | Purpose |
|---|---|---|
| **Next.js API Routes** | 14.x | Serverless API endpoints co-located with the frontend |
| **Node.js** | 20.x LTS | JavaScript runtime |
| **Prisma** | 5.x | Type-safe ORM and database schema management |
| **Zod** | 3.x | Request body and query param validation |
| **date-fns-tz** | latest | Timezone-aware date handling for scheduling logic |

### Key Backend Patterns

- **RESTful API design** — resource-oriented endpoints (`/api/appointments`, `/api/slots`, etc.)
- **Middleware pipeline** — authentication check → rate limiting → input validation → handler
- **Centralized error handling** — consistent error shapes returned to the client
- **Timezone normalization** — all datetimes stored as UTC; converted at the display layer

---

## Database

| Technology | Purpose |
|---|---|
| **PostgreSQL 16** | Primary relational database |
| **Prisma ORM** | Schema definition, migrations, and type-safe queries |
| **Prisma Migrate** | Version-controlled schema migrations |

### Schema Design Principles

- All timestamps stored in UTC
- Soft deletes (`deletedAt`) for appointments to preserve audit history
- Indexes on frequently queried columns (`userId`, `startTime`, `status`)
- Foreign key constraints enforced at the database level

---

## Authentication & Authorization

| Technology | Purpose |
|---|---|
| **NextAuth.js (Auth.js)** | Session management and OAuth provider integration |
| **bcryptjs** | Password hashing for credential-based login |
| **JSON Web Tokens (JWT)** | Stateless session tokens |

### Auth Providers Supported

- Email / Password (credentials)
- Google OAuth 2.0
- GitHub OAuth (optional / admin use)

### Authorization Model

- **Role-based access control (RBAC)** — roles: `USER`, `ADMIN`, `STAFF`
- Server-side session verification on all protected API routes
- Middleware-level route protection for dashboard pages

---

## Scheduling & Calendar

| Technology | Purpose |
|---|---|
| **FullCalendar** | Interactive calendar UI (month, week, day views) |
| **date-fns** | Slot generation, duration math, overlap detection |
| **date-fns-tz** | Timezone conversion for multi-timezone support |

### Core Scheduling Logic

- **Availability windows** — staff define recurring or one-off availability blocks
- **Conflict detection** — database-level unique constraints + application-layer checks
- **Buffer times** — configurable gap between appointments
- **Booking horizon** — configurable how far in advance users can book

---

## Infrastructure & Deployment

| Technology | Purpose |
|---|---|
| **Vercel** | Hosting, edge deployment, and CI/CD for Next.js |
| **Supabase / Railway** | Managed PostgreSQL hosting |
| **GitHub Actions** | CI pipeline (lint, type-check, test on PR) |
| **Docker** | Local development parity via `docker-compose` |
| **dotenv / Vercel Env** | Environment variable management |

### Environment Tiers

| Environment | Branch | Purpose |
|---|---|---|
| `development` | `feature/*` | Local development |
| `preview` | `main` PRs | Staging / QA |
| `production` | `main` (merged) | Live site |

---

## Testing

| Technology | Purpose |
|---|---|
| **Jest** | Unit and integration test runner |
| **React Testing Library** | Component testing |
| **Playwright** | End-to-end browser testing |
| **MSW (Mock Service Worker)** | API mocking in tests |

### Testing Strategy

- **Unit tests** — pure scheduling logic (slot generation, conflict detection, timezone math)
- **Integration tests** — API route handlers with a test database
- **E2E tests** — critical user flows (book appointment, cancel, reschedule)
- **Minimum coverage target: 80%** on scheduling logic modules

---

## Developer Tooling

| Tool | Purpose |
|---|---|
| **ESLint** | Linting with `eslint-config-next` + custom rules |
| **Prettier** | Code formatting |
| **Husky** | Git hooks for pre-commit lint and type checks |
| **lint-staged** | Run linters only on staged files |
| **Commitlint** | Enforce conventional commit messages |
| **TypeScript** | Strict mode enabled (`strict: true`) |

---

## Third-Party Integrations

| Service | Purpose |
|---|---|
| **Google Calendar API** | Sync appointments to/from Google Calendar |
| **Resend / SendGrid** | Transactional email (confirmations, reminders, cancellations) |
| **Stripe** | Payment processing for paid appointment types |
| **Twilio** (optional) | SMS reminders |

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                    Browser / Client                 │
│          Next.js (React, Tailwind, shadcn/ui)       │
└───────────────────────┬─────────────────────────────┘
                        │ HTTPS
┌───────────────────────▼─────────────────────────────┐
│               Next.js Server (Vercel Edge)          │
│   ┌─────────────┐   ┌──────────────────────────┐   │
│   │  App Router │   │  API Routes (/api/*)      │   │
│   │  (SSR/RSC)  │   │  Auth · Slots · Bookings  │   │
│   └─────────────┘   └──────────────┬───────────┘   │
└──────────────────────────────────  │ ──────────────┘
                                     │
┌────────────────────────────────────▼────────────────┐
│                    Prisma ORM                        │
└────────────────────────────────────┬────────────────┘
                                     │
┌────────────────────────────────────▼────────────────┐
│              PostgreSQL (Supabase / Railway)         │
└─────────────────────────────────────────────────────┘
```

---

*Last updated: 2026-03-22 — update this document whenever a new dependency is added or removed.*
