# Backend Report — Phases 1–4

Scope: `backend/**` plus this report. This report was written after backend phases 1 to 4, while that work was still uncommitted. The mobile app came later (phases 5 to 7) and is covered in `mobile/README.md` and the assessment checklist. Other changes showing in `git status` at the time (mobile/, design files) were parallel work and were not touched here.

Versions actually used: Node `v24.19.0`, pnpm `12.15.0`, TypeScript `5.9.3`, NestJS `11.2.13` (see "Decisions worth knowing" below for why not Nest 12).

## Checks at the end (all run, all passing)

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
- NestJS app (`src/main.ts`, `src/app.module.ts`). Settings are loaded by `ConfigModule` and checked with a Joi schema (`JWT_SECRET` required, at least 32 characters, plus `DATABASE_PATH`, `JWT_ISSUER/AUDIENCE`, `CORS_ORIGIN`, `PORT`). Bad settings stop the app at startup. `.env.example` lists every variable.
- `DatabaseModule` (global): opens `better-sqlite3`, switches on `journal_mode=WAL` (the safer, faster write mode), `foreign_keys=ON`, and `busy_timeout=5000`, provides the Drizzle client under `DATABASE_TOKEN`, and closes the connection on shutdown. Migrations (database change scripts) run automatically when the database opens (see Decisions below), which is safe to repeat, and also through `pnpm db:migrate` (`scripts/migrate.ts`).
- Drizzle SQLite schema in `src/database/sqlite/schema.ts`: `users` and `properties` tables, snake_case columns, UUID text primary keys, `timestamp_ms` integers, `images` as JSON text, enum columns with CHECK rules, indexes on `status`, `city`, `price_minor`, `created_at`, a unique index on `users.email` (stored lowercase), positive price and area checks, bedrooms and bathrooms cannot go below zero, and `created_by_id … ON DELETE SET NULL` (when the creator is deleted, this link becomes empty). Generated migration: `drizzle/0000_needy_iron_fist.sql` (plus its snapshot and journal files).
- `HealthModule`: `GET /api/v1/health`, public, backed by the database (`SELECT 1` through a health repository). It returns `{status, database, uptime, timestamp}` inside the `data` shape. When the database cannot be reached it answers `503` with `"database":"down"`. That path goes through a branch in the error handler that keeps the payload. It was not forced live (see Limitations).
- Shared request pipeline in `src/app.setup.ts` (used by `main.ts` and the end-to-end tests): request-id middleware (each request gets an id), request logging (method, path, status, duration and requestId, with query strings stripped and no bodies logged), Helmet (safety headers, with its CSP relaxed only for Swagger UI's inline bootstrap script), CORS (only origins listed in `CORS_ORIGIN` may call from a browser), global prefix `api/v1`, global `ValidationPipe` (`whitelist + forbidNonWhitelisted + transform`: unknown fields are rejected), global error handler (the error shape in `docs/api.md`; validation problems go into `details`, SQLite rule failures become `409`, badly formed JSON becomes `400`, everything else becomes a general `500` with no stack trace or database details), and a response helper that wraps successes in `{data}`, passes `{data, meta}` and `204` through untouched.
- Database swap layer, set up in phase 1 and used throughout: `USERS_REPOSITORY` / `PROPERTIES_REPOSITORY` symbols, with the SQLite versions in `…/repositories/sqlite-*.repository.ts` beside the interfaces. A search across the backend confirms Drizzle and `DATABASE_TOKEN` are imported **only** in `src/database/**` and the five SQLite repository files, never in services or controllers.
- Seed script `scripts/seed.ts` (details under "Seed data"); scripts:
  `start:dev`, `build`, `lint`, `test`, `test:e2e`, `db:generate`,
  `db:migrate`, `db:seed`, `typecheck`, `openapi:export`.
- `pnpm-workspace.yaml` in `backend/` contains **only** pnpm 12 `allowBuilds` approvals (`argon2`, `better-sqlite3`, `esbuild`, `@parcel/watcher`, `@scarf/scarf`), so a fresh `pnpm install` does not fail with `ERR_PNPM_IGNORED_BUILDS`. It declares no packages. It is not a pnpm workspace. The backend still installs on its own.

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
`pnpm db:generate` gave "2 tables … `drizzle/0000_needy_iron_fist.sql`". The first `pnpm typecheck` failed (TypeScript 7 had removed `moduleResolution: node` and `baseUrl`, and the `express` types were missing). Fixed by pinning TypeScript 5.9.3 (see Decisions) and adding `@types/express`. The final typecheck is clean.

---

## Phase 2 — Auth + Users

### What was built
- `POST /api/v1/auth/register` (public, 201): checks name 2 to 120 characters, a valid email, and password 8 to 128 characters. It **always** creates role `USER`. The role is never read from the request, and unknown fields such as `role` are rejected by the global checks. A duplicate email (letter case ignored) gives `409`. It returns `{accessToken, tokenType:"Bearer", expiresIn:3600, user}`.
- `POST /api/v1/auth/login` (public, 200): a general `401 "Invalid email or password"` for an unknown email and for a wrong password alike, so the reply never says which half failed.
- `GET /api/v1/auth/me` (signed in): loads the current user again through the service.
- Passwords: Argon2id (`m=19456, t=2, p=1`). Hashes never leave the users repository layer and are never put into responses.
- JWT: HS256 signing, 1 hour, issuer and audience checked on sign **and** verify, and the payload (the data inside the token) holds `sub` only. `JwtStrategy.validate()` loads the user from the database on every request, so deleted users lose access at once and role changes apply immediately. An unknown `sub` gives `401`.
- Authorization: a global `JwtAuthGuard` (login required by default) with `@Public()` opt-outs, then `RolesGuard` reading `@Roles()` marks, and a `@CurrentUser()` decorator. Guard order: rate limiter, then JWT, then roles.
- Rate limits through one named throttler (rate limiter) (`global`, 100 per minute), with tighter per-route limits: register `3/min`, login `5/min`. Throttler keys include the route, so the two endpoints are counted separately. Stored in memory, which only works for one running copy (see Limitations).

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
Unit tests (mocked `UsersRepository` and `JwtService`, meaning fake stand-ins instead of the real things): `auth.service.spec.ts`, 8 tests. Register success (USER role forced, email lowercased, Argon2id hash stored and different from the plain password, token shape right, no hash in the response), duplicate gives 409, a race where the same email slips in twice also gives 409, login success, wrong password gives the general 401, unknown email gives the same general 401, and `me` found and not found. All passing in the final run.

---

## Phase 3 — Properties CRUD

### What was built
Full CRUD (create, read, update, delete) per `docs/api.md`, with a thin controller, then service, then repository:

- `GET /api/v1/properties` (public): `page` (at least 1, default 1), `limit` (1 to 50, default 12), `q` (searches title, address and city, part of the text is enough, letter case ignored, and the SQL pattern characters `%` and `_` are escaped with `!` and `ESCAPE '!'` so they match literally instead of acting as wildcards), `city` (whole name, letter case ignored), `propertyType`, `status`, `sort` = `newest | price_asc | price_desc`. Unknown query parameters give `400`. Returns `{data, meta:{page, limit, total, totalPages, hasNextPage}}` (`totalPages` is `0` when `total` is `0`).
- `GET /api/v1/properties/:id` (public): an id that is not a UUID gives `400` (`ParseUUIDPipe`). A missing property gives `404 "Property not found"`.
- `POST` (ADMIN, 201), `PATCH` (ADMIN, 200), `DELETE` (ADMIN, 204, hard delete): the nested `location` object is flattened by the service before saving. Create defaults `currency=NGN`, `status=AVAILABLE`, `country=Nigeria`. Checks follow the spec (title 3 to 160 characters, description 20 to 5000, `priceMinor` a positive whole number of kobo, `areaSqm` a positive whole number, 1 to 10 image links with a protocol like `https://`, and the enum lists). PATCH can be partial all the way down, including partial `location` objects (only the fields given are merged) and `bedrooms/bathrooms: null` to clear them. An empty patch (including `location:{}`) gives `400`. PATCH has no DTO defaults, so a field that is not sent can never overwrite a stored value. `createdById` is recorded but never sent back. Timestamps go out as ISO strings.
- Swagger: explicit `@ApiProperty`/`@ApiOperation`/`@ApiBearerAuth` marks on every DTO and endpoint. The page sits at `/docs` and the JSON at `/docs-json`, both at the server root, outside the `api/v1` prefix (checked live). The document builder is shared between `main.ts` and the export script (`createOpenApiDocument` in `app.setup.ts`).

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
`properties.service.spec.ts`, 11 tests with a mocked repository (a fake stand-in): list filters passed through and page maths right (including empty-result `totalPages:0`), `location` mapping, `createdById` never sent back, get-by-id found and 404, create flattening and defaults, empty patch and `location:{}` patch give 400, partial location and `bedrooms:null` passed through, update 404, delete 404 and success. All passing.

---

## Phase 4 — Hardening, e2e, OpenAPI export

### What was built
- End-to-end (e2e) suite (`test/app.e2e-spec.ts`, 17 tests) against a real Nest app on in-memory SQLite (`DATABASE_PATH=:memory:` set in `test/setup-e2e.ts` and applied through `setupFiles` (Jest setup files that run before the tests). Migrations run automatically through `DatabaseModule`. Tables are cleared and the demo admin and user are re-seeded in `beforeAll` (setup that runs once before the tests) through the users repository. The app boots through the same `setupApp()` as production. Coverage: health check plus request-id making and echoing. UUID gives 400, missing property gives 404. Register, then duplicate gives 409, then bad data or an unknown field (`role`) gives 400. Login with a wrong password and with an unknown email both give the general 401, and user and admin logins succeed. `/auth/me` with no token, a bad token, and a good token. Who may write: no token gives 401, a `USER` gives 403. Admin creates three times (201, nested location, exact kobo amounts). Public reads. Paging counts. City (letter case ignored), type, status and `q` filters. Search escape proof (`q=%` matches only the title with a literal `%` in it). Both price sorts. A bad enum value and an unknown query parameter give 400. A `USER` PATCH and DELETE give 403. An empty PATCH gives 400. PATCH on a missing property gives 404. Partial PATCH, including `bedrooms:null` and location merging. Create validation failures give the 400 error shape with `details`. DELETE gives 204 with an empty body, then GET gives 404, then DELETE again gives 404. The suite is one sequential file on purpose, so the register, login and rate-limit counts stay inside the real limits (3 register calls and 4 login calls per run).
- `backend/openapi.json` exported (`pnpm openapi:export`). `scripts/export-openapi.ts` boots the app against `:memory:` and writes the document. Paths: `/api/v1/auth/{register,login,me}`, `/api/v1/properties{,/{id}}`, `/api/v1/health`.
- Final `pnpm lint` and `pnpm typecheck` clean. `pnpm build` OK.

### Files (Phase 4 primary)
`backend/openapi.json`, `backend/scripts/export-openapi.ts`,
`backend/test/app.e2e-spec.ts`, `backend/test/setup-e2e.ts`,
`backend/test/jest-e2e.json`, `backend/test/jest-unit.json`,
and this report (`docs/backend-report.md`).

### E2E bugs found and fixed during this phase (worth knowing)
1. A second named throttler applied to every route. With two throttlers (`global` plus a `strict` limit of 3), the third or later request to *any* route (for example the second property create) returned 429. Fixed by using a single `global` throttler with per-route `@Throttle` overrides.
2. The LIKE escape character. `ESCAPE '\'` inside a TypeScript template literal collapsed into a broken SQL literal (`500: ESCAPE expression must be a single character`). Switched the escape character to `!`.

### Manual smoke test (actual outputs, temporary database, `node dist/main.js`, port 3123)
Setup: `DATABASE_PATH=/tmp/opencode/nobzo-smoke/smoke.db pnpm db:migrate` gave "Migrations applied". `pnpm db:seed` gave "Seeded 2 users and 8 properties". An SQLite check showed users `[admin@nobzo.test ADMIN, user@nobzo.test USER]` and 8 properties (Lagos 6, Abuja 2). Then, against the running server:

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
- Server then stopped. A follow-up `curl` confirmed it no longer responds. The smoke database lived only under `/tmp/opencode/nobzo-smoke/`.

---

## Decisions worth knowing (and where this build differs from the spec)

1. NestJS 11 + TypeScript 5.9 instead of the newest versions (Nest 12 / TS 7). This was found by running the tools, not chosen by preference. First, TS 7 removed `moduleResolution:"node"` and `baseUrl`, which broke the standard Nest tsconfig (the TypeScript settings file) and ts-jest 29. Second, Nest 12 packages ship as ESM only. ESM is the newer JavaScript module format. On Node 24.9 and up, Jest 30 loads ESM-marked files natively and skips the TypeScript conversion step completely (checked in the `jest-runtime` source). In that ESM mode, `@nestjs/throttler` 6.8 (still CommonJS only, and still the latest release) hits a `require(esm)` cycle against `@nestjs/common`. Third, `@nestjs/config` 12 dropped Joi `validationSchema` support for Standard Schema. Nest 11.2 + config 4 + swagger 11.4 + throttler 6.8 + TS 5.9 is the last combination where Jest in CommonJS mode, ts-node scripts, `nest build`, and Joi validation all work with the stock starter settings. `engines.node >=20` records the minimum Node version. If the team later drops `@nestjs/throttler` or moves tests off Jest, revisiting Nest 12 becomes reasonable.
2. Migrations run automatically when the database opens, on top of `pnpm db:migrate`. The in-memory (`:memory:`) e2e test database needs this, and a fresh file database works on first boot too. Drizzle's journal (its record of applied migrations) makes running them again a no-op. The migration folder is found first at `./drizzle` under `backend/` (the folder you run from, cwd), then relative to the module. So run servers and scripts from `backend/`, as documented.
3. What the health check sends when the database is down. The spec says `503` with `"database":"down"`. The service throws `ServiceUnavailableException({status,database,uptime,timestamp})`. The error handler keeps that object under `data` in the 503 error shape. That is a fair reading of a vague corner. The database-up path matches the documented example exactly.
4. How rate limiting is shaped. One named throttler (rate limiter) at 100 per minute globally, plus tighter limits per route (register 3/min, login 5/min). See bug (1) above for why a second named throttler does not work in throttler v6.
5. PATCH `location` is partial. Only the fields given are merged, and `location.country` is optional on create (defaults to `Nigeria`). The spec says "same fields, all optional" without saying what partial nested objects should mean. Merging is the least surprising reading for a PATCH request.
6. CORS default `*` in `.env.example`, for local demo use. When `CORS_ORIGIN` lists origins, only those are allowed. Helmet's CSP (its content security rules) allows `'unsafe-inline'` for scripts and styles only so Swagger UI can start. Protect or turn off `/docs` in any real deployment, as the architecture doc already says.
7. Login timing (an accepted limit). Logging in with an unknown email answers the general 401 straight away, without checking an Argon2 hash. The messages never reveal whether an account exists, but the timing could. Checking a dummy hash every time would fix that and is easy future hardening.
8. `totalPages: 0` when `total: 0`. That comes straight from `Math.ceil`. It is written down here because the spec example only shows the non-empty case.
9. DTO definite-assignment (`!:`) on required class-validator fields. This keeps strict property initialization happy without constructors, which is the Nest convention. `QueryPropertiesDto` defaults are real initializers instead.
10. The seed script wipes the database by design. It deletes all users and properties in the target database, then inserts the demo ones. Running it again is safe (idempotent) and it is meant only for demo databases. Never point it at real data.

## Seed data summary

Accounts (demo only): `admin@nobzo.test` / `Admin123!` (ADMIN, "Nobzo Admin") and `user@nobzo.test` / `User123!` (USER, "Demo User"). Passwords are Argon2id-hashed. Fresh UUIDs are made on every seed run. All seeded properties belong to the admin.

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

Image links (3 per property, 24 different ones). Every candidate link was checked with `curl` (answered HTTP 200) **before** seeding. Only checked links are used:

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
cp .env.example .env        # then set a real JWT_SECRET (at least 32 chars) in .env
pnpm install
pnpm db:generate            # optional: migration already committed (drizzle/)
pnpm db:migrate             # creates ./data/nobzo.db and applies migrations
pnpm db:seed                # demo admin/user + 8 properties (safe to run again)
pnpm start:dev              # API http://localhost:3000/api/v1 · Swagger /docs

pnpm test                   # unit: 19 tests
pnpm test:e2e               # e2e: 17 tests (in-memory SQLite)
pnpm lint                   # eslint
pnpm typecheck              # tsc --noEmit (strict)
pnpm build && pnpm start:prod
pnpm openapi:export         # regenerates backend/openapi.json
```

Needs Node 20 or newer. Demo logins: `admin@nobzo.test` / `Admin123!`, `user@nobzo.test` / `User123!`. Example: `curl 'http://localhost:3000/api/v1/properties?status=AVAILABLE&limit=5'`.

## Known limits (and one old note, corrected)

- Blockers: none. Install, tests, lint, typecheck, build, OpenAPI export, and the live smoke test all pass on this machine.
- By design in the spec: no refresh tokens, password reset, email verification, file uploads (photo links only), soft delete, or history logs. When this report was written after phase 4, there was no admin screen and no mobile app yet. Both were built later in phases 5 to 7, including admin create, edit and delete inside the app. The server rules from this report did not change.
- Swagger UI and `/docs-json` are open to anyone who can reach the server (fine for the assessment and local demo). Protect them or turn them off outside local development.
- Rate limiting keeps its counts in memory. That works for one running copy. Several copies of the app would each keep their own counts (replicas).
- The health `503` branch is built but was not forced live. Forcing it needs a broken database connection, and the same connection backs the whole app.
- Image links are checked for shape only when a listing is saved. Whether the remote photo is still up is not checked at write time. The seed links were checked with `curl`, as noted above.
- Login does not do the dummy-hash timing fix for unknown emails (decision 7 above).
