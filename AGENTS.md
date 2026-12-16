# Nobzo Property Hub — Agent Guide

This file is where a new session starts. Read it before changing any code.

## What this is

This project was built for the NOBZO Verse Limited full-stack developer internship assessment:

- `backend/` — NestJS REST API, Drizzle ORM, SQLite, JWT auth, Swagger.
- `mobile/` — React Native + Expo client: public browsing for everyone, in-app login/register, and admin create/edit/delete.
- `docs/` — architecture, decisions, design system, API contract, assessment checklist.

The mobile app is the whole demo. Anyone can browse. Members register and log in in the app. Admins manage listings (create, edit, delete) from the phone. Swagger and direct HTTP calls follow the same rules on the server.

## Read first

1. `PRODUCT.md`: what the product is, who it is for, and what is in and out of scope.
2. `docs/architecture.md`: how the backend modules fit together, how a request moves through the app, the database tables, and how login works.
3. `docs/decisions.md`: the big choices that were made, and what they mean in practice.
4. `docs/design-system.md`: Keystone colours, fonts, spacing, and screen patterns.
5. `docs/api.md`: the API promise, endpoint by endpoint, with the response shapes.
6. `docs/assessment-checklist.md`: each brief requirement matched to where it lives in this project.

## Current status

- Phase 0 (foundations and design): done. The dark Keystone revision was approved by the user.
- Phases 1 to 4 (backend): done and checked again from scratch. All tests pass, and the live server was tried by hand. See `docs/backend-report.md`.
- Phases 5 to 6 (mobile foundation and screens): done.
- Phase 7 (finishing touches and in-app admin): done. The README was rewritten with screenshots and the checklist was verified. Login, register, and admin create/edit/delete were added to the app and clicked through end to end. The files from the final review are left for the user to commit.
- Do not begin the next phase without explicit user approval. The user reviews every phase.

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

## Commands (both apps exist now)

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
- Controllers stay thin: they only check the input, read who is calling, and shape the reply. Business rules live elsewhere.
- Business rules live in services. Services depend on repository interfaces (the swap layer), never on Drizzle.
- **Do not import Drizzle or the database token inside services or controllers.** Drizzle belongs in `src/database` and repository implementations.
- Request data shapes (DTOs) use `class-validator` and explicit Swagger decorators.
- Errors use the shared shape in `docs/api.md`. Never leak stack traces or database errors.
- Login is required by default: a global JWT guard (a login check on every route) protects every route. `@Public()` opts a route out. Writes require `ADMIN`.
- Tests are not optional. Each backend phase adds or updates unit/e2e coverage.
- Keep docs updated in the same phase as the code.
- **Do not commit.** The user reviews and commits themselves. Leave a per-phase file list in reports so commits can be split by phase (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).

## Switching databases later

SQLite is the database in this version. To switch to PostgreSQL later:

1. Repositories are interfaces (`PropertiesRepository`, `UsersRepository`). The SQLite versions of them live beside them.
2. Services and controllers depend only on the interfaces.
3. To add PostgreSQL: create a Postgres schema and migrations (database change scripts), write the repository interfaces again with the Postgres driver, and register those versions. The API data shapes, domain types, services, and controllers stay unchanged.
4. This is **not** a one-line driver switch. Do not claim otherwise in docs or interviews.

SQLite specifics:

- IDs are UUID strings made with `crypto.randomUUID()`.
- Timestamps are integer milliseconds (`mode: 'timestamp_ms'`), so `1755...` style numbers, not date text.
- Images are JSON text (`mode: 'json'`): a JSON list stored in one column.
- Enums (fixed lists of values like `SALE`/`RENT`) are text columns with check constraints, plus TypeScript union types.
- `PRAGMA foreign_keys = ON` (linked rows stay valid) and WAL mode (a faster, safer write mode) are switched on when the database opens.
- The demo database lives in `backend/data/` and is gitignored (Git never tracks it).

## Design system

- Internal name: **Keystone**.
- Look: dark and architectural. Charcoal background, ivory text. The first light version (white on cream) was dropped after user review because it felt summery.
- Headings: **Gloock**. Everything else in the app: **Archivo**. Prices and spec values use Archivo with fixed-width numbers, so digits line up.
- Colours: deep warm-charcoal background, ivory text, laterite orange for main buttons and selections, dark-tinted colours for states. No white surfaces. Green appears only in the available badge.
- No kicker/eyebrow above headings. No gradient text, glass, decorative blurs, colored side borders, or shadow-plus-border “ghost cards.”
- Cards use a border only. Floating controls may use a shadow only.
- The design preview is `docs/design-system.html`; tokens are documented in `docs/design-system.md`.
- Read `docs/design-system.md` before touching UI code.

## Working agreement

- Explain architecture and decisions before implementing a phase.
- Implement, test, update docs, then stop for review.
- After each phase report: what changed, which files, how it works, why, edge cases/security, and manual test steps.
- Write summaries in plain words. Avoid jargon; if a technical term is unavoidable, explain it in a few words right there. Keep it short. A summary, not a full document.
- Do not claim something works unless it was actually run and verified.
- Do not start the next phase until the user has reviewed and understood the current one.
