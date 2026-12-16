# Nobzo Property Hub — Agent Guide

This file is the entry point for a new session. Read it before changing code.

## What this is

A full-stack property management system built for the NOBZO Verse Limited Full-Stack Developer Internship assessment:

- `backend/` — NestJS REST API, Drizzle ORM, SQLite, JWT auth, Swagger.
- `mobile/` — React Native + Expo client: public browsing for everyone, in-app login/register, and admin create/edit/delete.
- `docs/` — architecture, decisions, design system, API contract, assessment checklist.

The mobile app is the whole demo. Anyone can browse; members register/login in the app; admins manage listings (create/edit/delete) from the phone. Swagger/HTTP enforces the same rules server-side.

## Read first

1. `PRODUCT.md` — product truth, users, scope, constraints.
2. `docs/architecture.md` — module boundaries, request lifecycle, data model, auth model.
3. `docs/decisions.md` — accepted decisions and their consequences.
4. `docs/design-system.md` — Keystone tokens, components, screen patterns.
5. `docs/api.md` — endpoint contract and response envelopes.
6. `docs/assessment-checklist.md` — requirement-to-implementation map.

## Current status

- **Phase 0 — Foundations and design:** complete; dark Keystone revision approved by user.
- **Phases 1–4 — Backend:** complete and independently verified (all tests re-run green, live server smoke-tested). See `docs/backend-report.md`.
- **Phases 5–6 — Mobile foundation + screens:** complete.
- **Phase 7 — Submission polish + in-app admin:** README rewritten with screenshots, checklist verified, and mobile login/register + admin create/edit/delete added and walkthrough-tested end to end in the app. Awaiting user review before the user commits and pushes.
- **Do not begin the next phase without explicit user approval.** The user reviews every phase.

## Repository layout

```text
nobzo-property-hub/
├── PRODUCT.md
├── AGENTS.md
├── README.md
├── docs/
│   ├── architecture.md
│   ├── decisions.md
│   ├── design-system.md
│   ├── design-system.html
│   ├── api.md
│   ├── assessment-checklist.md
│   └── assets/
├── backend/        # created in Phase 1
└── mobile/         # created in Phase 5
```

## Stack and package manager

- Backend: NestJS, TypeScript, Drizzle ORM, SQLite via `better-sqlite3`, JWT, Swagger.
- Mobile: Expo, React Native, Expo Router, TanStack Query, `expo-image`.
- Package manager: **pnpm**, used independently inside `backend/` and `mobile/`. There is no workspace file; keep the apps installable on their own.

## Commands (available once the apps exist)

```bash
# backend
cd backend
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm start:dev
pnpm test
pnpm test:e2e
pnpm lint

# mobile
cd mobile
pnpm install
pnpm start
```

## Engineering rules

- TypeScript strict mode. No `any` unless a comment explains why.
- Controllers stay thin: validation, auth context, and HTTP mapping only.
- Business rules live in services. Services depend on repository interfaces, never on Drizzle.
- **Do not import Drizzle or the database token inside services or controllers.** Drizzle belongs in `src/database` and repository implementations.
- Request DTOs use `class-validator` and explicit Swagger decorators.
- Errors use the shared envelope in `docs/api.md`. Never leak stack traces or database errors.
- Auth is secure by default: a global JWT guard protects every route; `@Public()` opts out. Writes require `ADMIN`.
- Tests are not optional. Each backend phase adds or updates unit/e2e coverage.
- Keep docs updated in the same phase as the code.
- **Do not commit.** The user reviews and commits themselves. Leave per-phase file lists in reports so commits can be split by phase (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).

## Database seam

SQLite is the v1 database. The swap path to PostgreSQL is:

1. Repositories are interfaces (`PropertiesRepository`, `UsersRepository`). SQLite implementations live beside them.
2. Services and controllers depend only on the interfaces.
3. To add PostgreSQL: create a Postgres schema and migrations, implement the repository interfaces with the Postgres driver, and register those providers. API DTOs, domain types, services, and controllers stay unchanged.
4. This is **not** a one-line driver switch. Do not claim otherwise in docs or interviews.

SQLite specifics:

- IDs are UUID strings generated with `crypto.randomUUID()`.
- Timestamps are integer milliseconds (`mode: 'timestamp_ms'`).
- Images are JSON text (`mode: 'json'`).
- Enums are text columns with check constraints and TypeScript union types.
- `PRAGMA foreign_keys = ON` and WAL mode are enabled at connection time.
- The demo database lives in `backend/data/` and is gitignored.

## Design system

- Internal name: **Keystone**.
- Direction: dark architectural editorial (evening charcoal ground, ivory type), refined away from the default cream + high-contrast serif + terracotta cluster. Revised after user review: white-on-cream read as summery.
- Display: **Gloock**. UI: **Archivo**. Prices and spec values use Archivo with tabular numerals.
- Palette: deep warm-charcoal canvas, ivory ink, dominant laterite for primary actions and selection, dark-tinted semantic state colours. No white surfaces. Green appears only in the available badge.
- No kicker/eyebrow above headings. No gradient text, glass, decorative blurs, colored side borders, or shadow-plus-border “ghost cards.”
- Cards use a border only. Floating controls may use a shadow only.
- The design preview is `docs/design-system.html`; tokens are documented in `docs/design-system.md`.
- Read `docs/design-system.md` before touching UI code.

## Working agreement

- Explain architecture and decisions before implementing a phase.
- Implement, test, update docs, then stop for review.
- After each phase report: what changed, which files, how it works, why, edge cases/security, and manual test steps.
- Write summaries in plain words. Avoid jargon; if a technical term is unavoidable, explain it in a few words right there. Keep it short — a summary, not a full document.
- Do not claim something works unless it was actually run and verified.
- Do not start the next phase until the user has reviewed and understood the current one.
