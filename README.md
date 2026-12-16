# Nobzo Property Hub

A full-stack property management system built for the **NOBZO Verse Limited Full-Stack Developer Internship assessment**.

The public mobile app lets people browse available properties and read their details. An authenticated administrator manages the catalogue through a documented REST API. The project is deliberately small in feature scope and unusually thorough in structure, security, documentation, and interface craft.

> **Status:** Phase 0 complete — awaiting review. The backend and mobile apps are implemented in later phases. Nothing below is claimed to run yet.

## Stack

| Layer | Choice |
|---|---|
| Backend | NestJS + TypeScript |
| Database | SQLite via `better-sqlite3` (repository seam for PostgreSQL) |
| ORM | Drizzle ORM + Drizzle Kit |
| Auth | Argon2id, JWT access tokens, role-based authorization |
| API docs | Swagger / OpenAPI |
| Mobile | React Native + Expo, Expo Router, TanStack Query |
| Package manager | pnpm (independent installs in each app) |

## Repository layout

```text
nobzo-property-hub/
├── PRODUCT.md                 # product truth for a new session
├── AGENTS.md                  # engineering guide for agents/new sessions
├── README.md
├── docs/
│   ├── architecture.md        # modules, data model, auth, request lifecycle
│   ├── decisions.md           # ADRs and consequences
│   ├── design-system.md       # Keystone tokens, components, screens
│   ├── design-system.html     # visual preview
│   ├── api.md                 # endpoint contract
│   └── assessment-checklist.md
├── backend/                   # Phase 1
└── mobile/                    # Phase 5
```

## Design

The interface uses **Keystone**, a dark architectural editorial system: deep warm-charcoal ground, ivory type, forest selection, laterite annotations, Gloock display type and Archivo UI. It is designed for trust and clarity, not dashboard decoration.

Open `docs/design-system.html` in a browser to review the palette, type, components, and phone-sized listing/detail mockups. The design system is documented in [`docs/design-system.md`](docs/design-system.md).

## Phases

| Phase | Scope | Status |
|---|---|---|
| 0 | Foundations, docs, design system, browser preview | complete — awaiting review |
| 1 | NestJS skeleton, SQLite schema/migrations, seed, health | complete |
| 2 | Auth, users, JWT, roles, rate limiting | complete |
| 3 | Properties CRUD, filters, pagination, Swagger | complete |
| 4 | Hardening, e2e tests, OpenAPI export, README API | complete |
| 5 | Expo foundation, fonts, tokens, UI primitives, API client | complete |
| 6 | Listing/detail screens, loading/error/empty states | complete — awaiting review |
| 7 | Screenshots/video, checklist, final demo | planned |

## Planned setup

Backend:

```bash
cd backend
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm start:dev
```

Mobile:

```bash
cd mobile
pnpm install
pnpm start
```

The API will run at `http://localhost:3000/api/v1`, Swagger at `/docs`, and the seeded demo accounts will be listed here in Phase 1.

## Documentation

- [Product record](PRODUCT.md)
- [Architecture](docs/architecture.md)
- [Decisions](docs/decisions.md)
- [Design system](docs/design-system.md)
- [API contract](docs/api.md)
- [Assessment checklist](docs/assessment-checklist.md)

## Context

This repository is an assessment submission, not a commercial product. Seed data is synthetic. Photography is from Unsplash and is illustrative only. The app name and visual system are proposals; no official NOBZO brand assets were supplied.
