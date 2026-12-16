# Backend Report — Phases 1–4

Scope: `backend/**` plus this report. No commits were made (HEAD is still the
pre-existing Phase 0 commit); everything is left uncommitted for the user to
split and commit. Other working-tree changes visible in `git status` (mobile/,
design files) belong to parallel work and were not touched by this session.

Environment actually used: Node `v24.19.0`, pnpm `12.15.0`, TypeScript
`5.9.3`, NestJS `11.2.13` (see "Key decisions" for why not Nest 12).

## Final verification snapshot (all run, all green)

| Command | Result |
|---|---|
| `pnpm install` | OK ("Already up to date" on re-run) |
| `pnpm db:generate` | Initial run generated `drizzle/0000_needy_iron_fist.sql`; re-run: "No schema changes, nothing to migrate" |
| `pnpm test` | **2 suites, 19 tests passed** (AuthService 8, PropertiesService 11) |
| `pnpm test:e2e` | **1 suite, 17 tests passed** |
| `pnpm lint` | Clean, no errors/warnings |
| `pnpm typecheck` | Clean (`tsc --noEmit`, strict mode) |
| `pnpm build` | OK, emits `dist/main.js` |
| `pnpm openapi:export` | Wrote `backend/openapi.json` (6 paths under `/api/v1`) |
| Live smoke test (temp DB, built server) | Health/register/admin-login/create/list/docs all behaved; 401/403 as expected; server killed afterwards (see Phase 4) |

---

## Phase 1 — Skeleton, database, health

### What was built
- NestJS app (`src/main.ts`, `src/app.module.ts`) with `ConfigModule` validated
  by a Joi schema (`JWT_SECRET` required, min 32 chars; `DATABASE_PATH`,
  `JWT_ISSUER/AUDIENCE`, `CORS_ORIGIN`, `PORT`), failing fast at startup.
  `.env.example` documents every variable.
- `DatabaseModule` (global): opens `better-sqlite3`, sets
  `journal_mode=WAL`, `foreign_keys=ON`, `busy_timeout=5000`, provides the
  Drizzle client under `DATABASE_TOKEN`, closes the connection on shutdown.
  Migrations are applied idempotently on open (see Decisions) and via
  `pnpm db:migrate` (`scripts/migrate.ts`).
- Drizzle SQLite schema in `src/database/sqlite/schema.ts`: `users` and
  `properties`, snake_case columns, UUID text PKs, `timestamp_ms` integers,
  `images` as JSON text, enum columns with CHECK constraints, indexes on
  `status`, `city`, `price_minor`, `created_at`, unique index on
  `users.email` (stored lowercase), positive price/area checks,
  non-negative bedrooms/bathrooms checks, `created_by_id … ON DELETE SET NULL`.
  Generated migration: `drizzle/0000_needy_iron_fist.sql` (+ snapshot/journal).
- `HealthModule`: `GET /api/v1/health`, public, DB-backed (`SELECT 1` through
  a health repository), returns `{status, database, uptime, timestamp}` in the
  `data` envelope; `503` with `"database":"down"` when unreachable (implemented
  via a payload-preserving branch in the exception filter; not exercised live —
  see Limitations).
- Shared request pipeline in `src/app.setup.ts` (used by `main.ts` and e2e):
  request-id middleware, request logging (method/path/status/duration/
  requestId, query strings stripped, no bodies), Helmet (CSP relaxed only for
  Swagger UI's inline bootstrap script), CORS (allowlist from `CORS_ORIGIN`),
  global prefix `api/v1`, global `ValidationPipe`
  (`whitelist + forbidNonWhitelisted + transform`), global exception filter
  (docs/api.md error envelope; validation arrays → `details`, SQLite
  constraints → `409`, malformed JSON → `400`, anything else → generic `500`
  with no stack/database leakage), and a response interceptor that wraps
  successes in `{data}` / passes `{data, meta}` and `204` through untouched.
- Repository seam established in Phase 1 and used throughout:
  `USERS_REPOSITORY` / `PROPERTIES_REPOSITORY` symbols,
  `…/repositories/sqlite-*.repository.ts` implementations beside the
  interfaces. A grep audit confirms Drizzle/`DATABASE_TOKEN` imports exist
  **only** in `src/database/**` and the five SQLite repository files
  (never in services/controllers).
- Seed script `scripts/seed.ts` (details under "Seed data"); scripts:
  `start:dev`, `build`, `lint`, `test`, `test:e2e`, `db:generate`,
  `db:migrate`, `db:seed`, `typecheck`, `openapi:export`.
- `pnpm-workspace.yaml` in `backend/` contains **only** pnpm 12
  `allowBuilds` approvals (`argon2`, `better-sqlite3`, `esbuild`,
  `@parcel/watcher`, `@scarf/scarf`) so a fresh `pnpm install` does not fail
  with `ERR_PNPM_IGNORED_BUILDS`. It declares no packages — this is not a
  pnpm workspace; backend remains independently installable.

### Files (Phase 1 primary)
`backend/package.json`, `backend/pnpm-lock.yaml`, `backend/pnpm-workspace.yaml`,
`backend/tsconfig.json`, `backend/tsconfig.build.json`, `backend/nest-cli.json`,
`backend/eslint.config.mjs`, `backend/.env.example`, `backend/.gitignore`,
`backend/drizzle.config.ts`, `backend/drizzle/**`,
`backend/src/main.ts`, `backend/src/app.module.ts`*, `backend/src/app.setup.ts`*,
`backend/src/config/env.validation.ts`,
`backend/src/database/database.constants.ts`, `backend/src/database/database.module.ts`,
`backend/src/database/sqlite/client.ts`, `backend/src/database/sqlite/schema.ts`,
`backend/src/common/filters/http-exception.filter.ts`,
`backend/src/common/interceptors/response.interceptor.ts`,
`backend/src/common/middleware/request-id.middleware.ts`,
`backend/src/common/middleware/request-logging.middleware.ts`,
`backend/src/modules/health/**` (controller/service/module,
`health-repository.interface.ts`, `repositories/sqlite-health.repository.ts`),
`backend/scripts/migrate.ts`, `backend/scripts/seed.ts`.
(* shared files also touched in later phases.)

### Verification at this stage
`pnpm db:generate` → "2 tables … `drizzle/0000_needy_iron_fist.sql`".
First `pnpm typecheck` failed (TypeScript 7 had removed `moduleResolution:
node`/`baseUrl`; missing `express` types). Fixed by pinning TypeScript
5.9.3 (see Decisions) and adding `@types/express`. Final typecheck is clean.

---

## Phase 2 — Auth + Users

### What was built
- `POST /api/v1/auth/register` (public, 201): validates name 2–120, email,
  password 8–128; **always** creates role `USER` (role is never read from the
  request; unknown fields such as `role` are rejected by the global pipe).
  Duplicate email (case-insensitive) → `409`. Returns
  `{accessToken, tokenType:"Bearer", expiresIn:3600, user}`.
- `POST /api/v1/auth/login` (public, 200): generic `401 "Invalid email or
  password"` for unknown email and wrong password alike.
- `GET /api/v1/auth/me` (authenticated): reloads the user via the service.
- Passwords: Argon2id (`m=19456, t=2, p=1`). Hashes never leave the users
  repository layer / are never mapped into responses.
- JWT: HS256, 1 hour, `iss`/`aud` enforced on sign **and** verify, payload
  contains `sub` only. `JwtStrategy.validate()` loads the user from the
  database on every request (deleted users/role changes apply immediately);
  unknown `sub` → `401`.
- Authorization: global `JwtAuthGuard` (secure by default) with `@Public()`
  opt-outs, then `RolesGuard` reading `@Roles()` metadata,
  `@CurrentUser()` decorator. Guard order: Throttler → JWT → Roles.
- Rate limits via one named throttler (`global`, 100/min) with per-route
  overrides: register `3/min`, login `5/min` (throttler keys include the
  route, so the two endpoints are counted independently). In-memory storage
  (single-instance assumption — see Limitations).

### Files (Phase 2 primary)
`backend/src/modules/users/users.repository.interface.ts`,
`backend/src/modules/users/repositories/sqlite-users.repository.ts`,
`backend/src/modules/users/users.module.ts`,
`backend/src/modules/auth/auth.controller.ts`, `auth.service.ts`,
`auth.module.ts`, `strategies/jwt.strategy.ts`,
`dto/register.dto.ts`, `dto/login.dto.ts`, `dto/auth-response.dto.ts`,
`backend/src/common/decorators/{public,roles,current-user}.decorator.ts`,
`backend/src/common/guards/{jwt-auth,roles}.guard.ts`,
`backend/src/common/types/authenticated-user.interface.ts`,
plus throttler/guard registration in `src/app.module.ts`*.

### Verification at this stage
Unit tests (mocked `UsersRepository` + `JwtService`):
`auth.service.spec.ts` — 8 tests: register success (USER role forced, email
lowercased, Argon2id hash stored ≠ plaintext, token shape, no hash in
response), duplicate → 409, unique-constraint race → 409, login success,
wrong password → generic 401, unknown email → same generic 401, `me` found
and not-found. All passing in the final run.

---

## Phase 3 — Properties CRUD

### What was built
Full CRUD per `docs/api.md`, thin controller → service → repository:

- `GET /api/v1/properties` (public): `page` (≥1, default 1), `limit`
  (1–50, default 12), `q` (title/address/city, substring, case-insensitive,
  **LIKE wildcards escaped** with `!` … `ESCAPE '!'` so `%`/`_` match
  literally), `city` (case-insensitive exact), `propertyType`, `status`,
  `sort` = `newest | price_asc | price_desc`. Unknown query params → `400`.
  Returns `{data, meta:{page, limit, total, totalPages, hasNextPage}}`
  (`totalPages` is `0` when `total` is `0`).
- `GET /api/v1/properties/:id` (public): non-UUID → `400` (`ParseUUIDPipe`),
  missing → `404 "Property not found"`.
- `POST` (ADMIN, 201) / `PATCH` (ADMIN, 200) / `DELETE` (ADMIN, 204 hard
  delete): nested `location` DTO flattened by the service; create defaults
  `currency=NGN`, `status=AVAILABLE`, `country=Nigeria`; validation per spec
  (title 3–160, description 20–5000, `priceMinor` positive integer kobo,
  `areaSqm` positive integer, 1–10 protocol-bearing image URLs, enums).
  PATCH is fully partial — including partial `location` objects (only given
  fields merge) and `bedrooms/bathrooms: null` to clear them; an empty patch
  (including `location:{}`) → `400`. No DTO defaults on PATCH, so absent
  fields can never overwrite stored values. `createdById` is recorded but
  never exposed; timestamps serialize as ISO strings.
- Swagger: explicit `@ApiProperty`/`@ApiOperation`/`@ApiBearerAuth`
  decorators on every DTO/endpoint; UI at `/docs`, JSON at `/docs-json`
  (both at the server root, outside the `api/v1` prefix — verified live).
  The document builder is shared between `main.ts` and the export script
  (`createOpenApiDocument` in `app.setup.ts`).

### Files (Phase 3 primary)
`backend/src/modules/properties/properties.controller.ts`,
`properties.service.ts`, `properties.service.spec.ts`,
`properties.types.ts`, `properties-repository.interface.ts`,
`properties.module.ts`,
`repositories/sqlite-properties.repository.ts`,
`dto/create-property.dto.ts`, `dto/update-property.dto.ts`,
`dto/query-properties.dto.ts`, `dto/location.dto.ts`,
`dto/property-response.dto.ts`,
plus Swagger setup in `src/main.ts`* / `src/app.setup.ts`*.

### Verification at this stage
`properties.service.spec.ts` — 11 tests with a mocked repository: list
filter pass-through + meta math (incl. empty-result `totalPages:0`),
`location` mapping, `createdById` not exposed, get-by-id found/404, create
flattening + defaults, empty/`location:{}` patch → 400, partial location +
`bedrooms:null` pass-through, update 404, delete 404/success. All passing.

---

## Phase 4 — Hardening, e2e, OpenAPI export

### What was built
- E2E suite (`test/app.e2e-spec.ts`, 17 tests) against a real Nest app on
  in-memory SQLite (`DATABASE_PATH=:memory:` via `test/setup-e2e.ts`, applied
  through `setupFiles`; migrations auto-applied by `DatabaseModule`; tables
  truncated and demo admin/user re-seeded in `beforeAll` via the users
  repository). Boots through the same `setupApp()` as production.
  Coverage: health + request-id generation/echo; UUID 400 vs 404;
  register → duplicate 409 → invalid payload/unknown field (`role`) 400;
  login wrong-password and unknown-email generic 401s, user + admin login
  success; `/auth/me` with/without/bad token; write matrix (no token 401,
  USER 403); admin create ×3 (201, nested location, exact kobo); public
  read; pagination meta; city (case-insensitive)/type/status/`q` filters;
  LIKE-escape proof (`q=%` matches only the literal-`%` title); both price
  sorts; invalid enum + unknown query param 400; USER PATCH/DELETE 403;
  empty PATCH 400; PATCH missing 404; partial PATCH incl. `bedrooms:null`
  and location merge; create-validation 400 envelope with `details`;
  DELETE 204 (empty body) → GET 404 → re-DELETE 404. The suite is one
  sequential file by design so register/login/rate-limit counts stay within
  the real limits (3 register, 4 login calls per run).
- `backend/openapi.json` exported (`pnpm openapi:export`,
  `scripts/export-openapi.ts` boots the app against `:memory:` and writes
  the document — paths `/api/v1/auth/{register,login,me}`,
  `/api/v1/properties{,/{id}}`, `/api/v1/health`).
- Final `pnpm lint` + `pnpm typecheck` clean; `pnpm build` OK.

### Files (Phase 4 primary)
`backend/openapi.json`, `backend/scripts/export-openapi.ts`,
`backend/test/app.e2e-spec.ts`, `backend/test/setup-e2e.ts`,
`backend/test/jest-e2e.json`, `backend/test/jest-unit.json`,
and this report (`docs/backend-report.md`).

### E2E bugs found and fixed during this phase (worth knowing)
1. **Second named throttler applied to every route.** With two throttlers
   (`global` + a `strict` limit-3), the third+ request to *any* route
   (e.g. the 2nd property create) returned 429. Fixed by using a single
   `global` throttler with per-route `@Throttle` overrides.
2. **LIKE escape literal.** `ESCAPE '\'` inside a TS template literal
   collapsed to a broken SQL literal (`500: ESCAPE expression must be a
   single character`). Switched the escape character to `!`.

### Manual smoke test (actual outputs, temp DB, `node dist/main.js`, port 3123)
Setup: `DATABASE_PATH=/tmp/opencode/nobzo-smoke/smoke.db pnpm db:migrate`
→ "Migrations applied"; `pnpm db:seed` → "Seeded 2 users and 8 properties";
SQLite check → users `[admin@nobzo.test ADMIN, user@nobzo.test USER]`,
8 properties (Lagos 6, Abuja 2). Then, against the booted server:

- `GET /api/v1/health` → `200 {"data":{"status":"ok","database":"up",…}}`
- `POST /auth/register` (smoke user) → `201`, role `USER`, no password hash
- `POST /auth/login` as `admin@nobzo.test` → `200`, Bearer token issued
- `POST /properties` as admin → `201`, created "Smoke-Test Duplex in Ikoyi",
  `priceMinor:12000000000`, nested location, ISO timestamps
- `POST /properties` as USER → `403 {"statusCode":403,"error":"Forbidden",…}`
- `POST /properties` without token → `401 {"statusCode":401,…}`
- `GET /properties?status=AVAILABLE&limit=3` →
  `meta {page:1, limit:3, total:8, totalPages:3, hasNextPage:true}` (7 seeded
  available + the smoke-created one), newest first
- `GET /docs` → `200`; `GET /docs-json` → all 6 paths listed above
- Server then killed; a follow-up `curl` confirmed it no longer responds.
  The smoke database lived only under `/tmp/opencode/nobzo-smoke/`.

---

## Key decisions / deviations from spec (with reasons)

1. **NestJS 11 + TypeScript 5.9 instead of the newest majors (Nest 12 / TS 7).**
   Discovered by running the tools, not by preference: (a) TS 7 removed
   `moduleResolution:"node"`/`baseUrl`, breaking the standard Nest tsconfig
   and ts-jest 29; (b) Nest 12 packages are ESM-only — on Node ≥24.9 Jest 30
   native-loads ESM-marked files and *bypasses transforms entirely*
   (verified in `jest-runtime` source), and in Jest's ESM mode the
   CommonJS-only `@nestjs/throttler` 6.8 (still the latest release) hits a
   `require(esm)` cycle against `@nestjs/common`; (c) `@nestjs/config` 12
   dropped Joi `validationSchema` support for Standard Schema. Nest 11.2 +
   config 4 + swagger 11.4 + throttler 6.8 + TS 5.9 is the last combination
   where Jest (CJS), ts-node scripts, `nest build`, and Joi validation all
   work with the stock starter configuration. `engines.node >=20` records
   the floor. *If the team later drops `@nestjs/throttler` or moves tests
   off Jest, revisiting Nest 12 becomes reasonable.*
2. **Migrations auto-apply on database open** (in addition to
   `pnpm db:migrate`). Required for the `:memory:` e2e database and makes a
   fresh file DB work on first boot; Drizzle's journal makes re-application
   a no-op. Migration folder is resolved from `./drizzle` under `backend/`
   first (cwd), then relative to the module — run servers/scripts from
   `backend/` as documented.
3. **Health-down shape.** Spec says `503` with `"database":"down"`. The
   service throws `ServiceUnavailableException({status,database,uptime,
   timestamp})`; the filter preserves that object under `data` in the 503
   error envelope. Reasonable interpretation of an ambiguous corner; the
   up-path matches the documented example exactly.
4. **Rate limiting shape.** One named throttler (100/min global) + route
   overrides (register 3/min, login 5/min) — see bug (1) above for why a
   second named throttler does not work in throttler v6.
5. **PATCH `location` is partial** (merge given fields only) and
   `location.country` is optional on create (defaults `Nigeria`). Spec says
   "same fields, all optional" without defining nested-partial semantics;
   merging is the least-surprise reading for a PATCH.
6. **CORS default `*` in `.env.example`** (local demo), with a real
   allowlist when `CORS_ORIGIN` lists origins. Helmet CSP allows
   `'unsafe-inline'` for scripts/styles solely so Swagger UI can bootstrap;
   consider protecting/disabling `/docs` in any real deployment (as the
   architecture doc already states).
7. **Login timing side-channel (accepted limitation).** Unknown-email login
   returns the generic 401 immediately without an Argon2 verification;
   messages do not enumerate accounts, but response timing could. Adding a
   dummy-hash verification is easy future hardening.
8. **`totalPages: 0` when `total: 0`** (straight `Math.ceil`); documented
   here because the spec's example only shows the non-empty case.
9. **DTO definite-assignment (`!:`)** on required class-validator fields to
   keep `strict` property initialization without constructors, per Nest
   convention. `QueryPropertiesDto` defaults are real initializers instead.
10. **Seed script is destructive by design** (deletes all users/properties
    in the target DB, then inserts). It is idempotent and intended only for
    demo databases — never point it at real data.

## Seed data summary

Accounts (demo only): `admin@nobzo.test` / `Admin123!` (ADMIN, "Nobzo Admin")
and `user@nobzo.test` / `User123!` (USER, "Demo User"), Argon2id-hashed,
created with fresh UUIDs on every seed run; all seeded properties are
attributed to the admin.

8 properties (prices shown in naira; stored as kobo = naira × 100):

| Title | City | Type / Listing | Status | Price | Beds | Area |
|---|---|---|---|---|---|---|
| 4-Bedroom Duplex in Lekki Phase 1 | Lagos | DUPLEX / SALE | AVAILABLE | ₦250,000,000 | 4 | 420 m² |
| 3-Bedroom Apartment near Banana Island Road, Ikoyi | Lagos | APARTMENT / RENT | AVAILABLE | ₦8,500,000 | 3 | 165 m² |
| 5-Bedroom Detached House in Maitama | Abuja | HOUSE / SALE | AVAILABLE | ₦180,000,000 | 5 | 510 m² |
| 4-Bedroom Semi-Detached Duplex in Ikeja GRA | Lagos | DUPLEX / RENT | AVAILABLE | ₦6,000,000 | 4 | 340 m² |
| 2-Bedroom Apartment in Yaba | Lagos | APARTMENT / RENT | RENTED | ₦2,800,000 | 2 | 95 m² |
| 5-Bedroom Waterfront Duplex on Banana Island | Lagos | DUPLEX / SALE | AVAILABLE | ₦850,000,000 | 5 | 760 m² |
| 800sqm Residential Land in Guzape | Abuja | LAND / SALE | AVAILABLE | ₦95,000,000 | null | 800 m² |
| Open-Plan Commercial Space in Victoria Island | Lagos | COMMERCIAL / RENT | AVAILABLE | ₦45,000,000 | null | 600 m² |

Image URLs (3 per property, 24 unique). Every candidate URL was verified
with `curl` (HTTP 200) **before** seeding; only verified URLs are used:

- Lekki Phase 1 duplex:
  https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&auto=format&fit=crop&q=80 ·
  https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&auto=format&fit=crop&q=80 ·
  https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&auto=format&fit=crop&q=80
- Ikoyi apartment:
  https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&auto=format&fit=crop&q=80 ·
  https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1200&auto=format&fit=crop&q=80 ·
  https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200&auto=format&fit=crop&q=80
- Maitama house:
  https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&auto=format&fit=crop&q=80 ·
  https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&auto=format&fit=crop&q=80 ·
  https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1200&auto=format&fit=crop&q=80
- Ikeja GRA duplex:
  https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=1200&auto=format&fit=crop&q=80 ·
  https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1200&auto=format&fit=crop&q=80 ·
  https://images.unsplash.com/photo-1605146769289-440113cc3d00?w=1200&auto=format&fit=crop&q=80
- Yaba apartment:
  https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&auto=format&fit=crop&q=80 ·
  https://images.unsplash.com/photo-1494526585095-c41746248156?w=1200&auto=format&fit=crop&q=80 ·
  https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&auto=format&fit=crop&q=80
- Banana Island duplex:
  https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200&auto=format&fit=crop&q=80 ·
  https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200&auto=format&fit=crop&q=80 ·
  https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200&auto=format&fit=crop&q=80
- Guzape land:
  https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&auto=format&fit=crop&q=80 ·
  https://images.unsplash.com/photo-1449844908441-8829872d2607?w=1200&auto=format&fit=crop&q=80 ·
  https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=1200&auto=format&fit=crop&q=80
- Victoria Island commercial:
  https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&auto=format&fit=crop&q=80 ·
  https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&auto=format&fit=crop&q=80 ·
  https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=1200&auto=format&fit=crop&q=80

## How to run everything from scratch

```bash
cd backend
cp .env.example .env        # then set a real JWT_SECRET (≥32 chars) in .env
pnpm install
pnpm db:generate            # optional: migration already committed (drizzle/)
pnpm db:migrate             # creates ./data/nobzo.db and applies migrations
pnpm db:seed                # demo admin/user + 8 properties (idempotent)
pnpm start:dev              # API http://localhost:3000/api/v1 · Swagger /docs

pnpm test                   # unit: 19 tests
pnpm test:e2e               # e2e: 17 tests (in-memory SQLite)
pnpm lint                   # eslint
pnpm typecheck              # tsc --noEmit (strict)
pnpm build && pnpm start:prod
pnpm openapi:export         # regenerates backend/openapi.json
```

Requires Node ≥ 20. Demo logins: `admin@nobzo.test` / `Admin123!`,
`user@nobzo.test` / `User123!`. Example:
`curl 'http://localhost:3000/api/v1/properties?status=AVAILABLE&limit=5'`.

## Known limitations / blockers

- **Blockers: none.** Install, tests, lint, typecheck, build, OpenAPI
  export, and the live smoke test all pass on this machine.
- By design (spec): no refresh tokens, password reset, email verification,
  uploads (URLs only), soft delete, audit logs, or admin UI; mobile is
  read-only and the mobile app does not exist yet.
- Swagger UI + `/docs-json` are publicly reachable (assessment/demo);
  protect or disable outside local development.
- Rate limiting uses throttler's in-memory store: correct for one process,
  not shared across replicas.
- The health `503` branch is implemented but was not forced live (it needs
  a broken DB connection; the same connection backs the whole app).
- Image URLs are format-validated only; remote availability is not checked
  at write time (seed URLs were curl-verified, see above).
- Login has no dummy-hash timing equalization for unknown emails
  (decision 7 above).
