# Architecture

Status: built and checked. Backend phases 1 to 4 and mobile phases 5 to 7 are done. See `docs/assessment-checklist.md` for which brief requirement lives where.

## System overview

```text
Expo app (React Native)
        │  HTTPS + JSON
        ▼
NestJS API  /api/v1
        │
        ├── AuthModule ──────► UsersRepository ──► SQLite (Drizzle)
        ├── PropertiesModule ─► PropertiesRepository ─► SQLite (Drizzle)
        ├── HealthModule
        └── ConfigModule / DatabaseModule
```

The backend is one app split into modules (a modular monolith). The brief is one list of properties with login on top. Splitting it into separate services would add network calls between parts, extra deployment steps, and failures that only show up when parts cannot reach each other, with no product reason. Nest modules keep the parts apart, and the repository interfaces (the swap layer) keep the database behind one door.

## Repository layout

```text
nobzo-property-hub/
├── PRODUCT.md
├── AGENTS.md
├── README.md
├── docs/
├── backend/                     # Phase 1
│   ├── src/
│   │   ├── main.ts
│   │   ├── app.module.ts
│   │   ├── app.setup.ts         # pipes/filters shared by main + e2e
│   │   ├── config/
│   │   ├── database/
│   │   │   ├── database.module.ts
│   │   │   ├── database.constants.ts
│   │   │   └── sqlite/
│   │   │       ├── client.ts
│   │   │       └── schema.ts
│   │   ├── common/
│   │   │   ├── decorators/
│   │   │   ├── guards/
│   │   │   ├── filters/
│   │   │   ├── interceptors/
│   │   │   ├── middleware/
│   │   │   └── types/
│   │   └── modules/
│   │       ├── auth/
│   │       ├── users/
│   │       ├── properties/
│   │       └── health/
│   ├── drizzle/                 # generated SQLite migrations
│   ├── scripts/seed.ts
│   ├── test/
│   ├── drizzle.config.ts
│   ├── .env.example
│   └── package.json
└── mobile/                      # Phase 5
    └── src/
        ├── app/                 # Expo Router routes
        ├── components/
        ├── hooks/
        ├── lib/
        └── theme/
    ├── assets/
    ├── app.config.ts
    └── package.json
```

## Backend modules

| Module | Responsibility | Depends on |
|---|---|---|
| `ConfigModule` | Load `.env` settings, check them with Joi, stop at startup if they are wrong | — |
| `DatabaseModule` | Open SQLite, switch on its settings (see below), provide Drizzle | Config |
| `UsersModule` | User lookup/creation; provides `UsersRepository` binding | Database |
| `AuthModule` | Register/login/me, Argon2id, JWT strategy, token issuing | Users |
| `PropertiesModule` | CRUD, filters, pagination, response mapping | Database |
| `HealthModule` | DB-backed health check | Database |

`AppModule` brings the feature modules together and registers the global guards (the checks that run on every request) and the rate limiter.

## Request lifecycle

```text
request-id middleware
  → Helmet / CORS
  → rate limiter
  → global JWT guard (secure by default; @Public opts out)
  → roles guard (@Roles(ADMIN))
  → ValidationPipe (whitelist, forbidNonWhitelisted, transform)
  → controller
  → service
  → repository interface
  → SQLite repository (Drizzle)
  → global exception filter
  → request logging
```

The error handler and the validation settings live in `app.setup.ts`. Both `main.ts` (the real server) and the end-to-end tests call it, so the tests hit the same checks and produce the same error shapes as the running app.

## Data model

SQLite tables use snake_case columns and camelCase TypeScript fields.

### `users`

| Column | Type | Notes |
|---|---|---|
| `id` | `text` PK | UUID from `crypto.randomUUID()` |
| `name` | `text` | 2–120 characters |
| `email` | `text` | unique index; stored lowercase |
| `password_hash` | `text` | Argon2id hash; never returned |
| `role` | `text` | `USER` or `ADMIN`, check constraint |
| `created_at` | `integer` | Unix milliseconds |
| `updated_at` | `integer` | Unix milliseconds |

### `properties`

| Column | Type | Notes |
|---|---|---|
| `id` | `text` PK | UUID |
| `title` | `text` | 3–160 characters |
| `description` | `text` | 20–5000 characters |
| `price_minor` | `integer` | positive; kobo |
| `currency` | `text` | ISO 4217, default `NGN` |
| `listing_type` | `text` | `RENT` or `SALE` |
| `property_type` | `text` | `APARTMENT`, `HOUSE`, `DUPLEX`, `LAND`, `COMMERCIAL` |
| `status` | `text` | `AVAILABLE`, `RENTED`, `SOLD`; default `AVAILABLE` |
| `bedrooms` | `integer` null | nullable for land/commercial |
| `bathrooms` | `integer` null | nullable |
| `area_sqm` | `integer` | positive |
| `address` | `text` | |
| `city` | `text` | |
| `state` | `text` | |
| `country` | `text` | default `Nigeria` |
| `images` | `text` | JSON array of 1–10 URL strings |
| `created_by_id` | `text` null | FK to `users.id`, `ON DELETE SET NULL` |
| `created_at` | `integer` | Unix milliseconds |
| `updated_at` | `integer` | Unix milliseconds |

Indexes (quick lookup shortcuts the database keeps up to date): `status`, `city`, `price_minor`, `created_at`. Check constraints (rules the database itself enforces) sit on the enum-like text columns and keep price and area positive.

### Why these choices

- SQLite now. One file, no server to install, setup stays trivial. WAL mode (faster, safer writes) and foreign keys (linked rows must stay valid) are switched on every time the database opens.
- UUIDs as text. Safe to show in web addresses, and they can move to Postgres `uuid` columns later. SQLite has no built-in UUID type.
- Timestamps as integer milliseconds. Drizzle turns them into `Date` values in code. The API sends them back as ISO text like `2026-12-16T10:00:00.000Z`.
- Images as JSON text. SQLite has no array type, so the links sit in one column as a JSON list. The repository layer turns that text into a `string[]` (a list of links). Postgres could use `text[]` or `jsonb` instead.
- Enums as text plus checks. SQLite has no enum type, so TypeScript unions (fixed lists of allowed values) and database check rules both enforce the values.
- Money as integer kobo. Whole numbers cannot drift the way decimals do. SQLite integers hold 64 bits, so ₦250,000,000 (25,000,000,000 kobo) is safe.
- Hard delete. Matches the brief's delete. Soft delete (hiding rows) and history logs are future work.

## The database swap layer

Services depend on interfaces (a promise of the methods listed below), not on Drizzle:

```ts
export interface PropertiesRepository {
  findMany(filters: PropertyFilters): Promise<PaginatedProperties>;
  findById(id: string): Promise<Property | null>;
  create(input: CreatePropertyData): Promise<Property>;
  update(id: string, input: UpdatePropertyData): Promise<Property | null>;
  delete(id: string): Promise<boolean>;
}

export const PROPERTIES_REPOSITORY = Symbol('PROPERTIES_REPOSITORY');
```

The SQLite version of this lives in `modules/properties/repositories/sqlite-properties.repository.ts` and is the place that imports Drizzle. The service asks for `PROPERTIES_REPOSITORY` and gets whichever version is registered. That is the only extra layer added for swappability. It also lets the service be unit tested with a fake repository, no database needed.

Switching to PostgreSQL later: add `src/database/postgres/` with a Postgres schema and migrations, write the same repository interfaces again with the Postgres driver, and change which version is registered. Domain types, services, controllers, request shapes, and the mobile app stay unchanged. It is real work, not a setting you flip.

## Authentication and authorization

- Registration takes `name`, `email`, `password`. It always creates a `USER`. The role is never read from the request.
- Passwords are hashed with Argon2id. Login errors stay vague, so nobody can tell whether an email exists.
- Login tokens (JWTs) use HS256 signing, last 1 hour, and check who issued them and who they are for (`iss` and `aud`). The token carries only the user id (`sub`).
- The login check loads the user from the database on every signed-in request. Deleted users lose access at once, and role changes apply right away.
- A global `JwtAuthGuard` (login check on every route) protects all routes. `@Public()` marks the exceptions: register, login, property reads, health.
- `RolesGuard` reads the `@Roles(...)` marks. Property writes require `ADMIN`.
- Login and registration are rate-limited more tightly than the global default (repeated tries get slowed down).
- No refresh tokens, password reset, or email verification in this version. These are known limits, written down in the checklist.

## API surface

See `docs/api.md` for the full contract. Summary:

- `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me`
- `GET /api/v1/properties`, `GET /api/v1/properties/:id`
- `POST /api/v1/properties`, `PATCH /api/v1/properties/:id`, `DELETE /api/v1/properties/:id`
- `GET /api/v1/health`

Success responses use `{ "data": ... }`. Lists add `meta` (page counts). Errors use one flat shape with `statusCode`, `error`, `message`, optional `details`, `path`, `timestamp`, and `requestId`.

## Validation and error handling

- Global `ValidationPipe`: `whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`. Unknown fields are rejected, so a client cannot set fields it should not be able to set (mass assignment).
- Request shapes (DTOs) use `class-validator` and explicit `@ApiProperty` marks for Swagger.
- UUID path params (the id in the web address) are checked before they reach the service.
- The error handler tidies up `HttpException` replies, moves validation problems into `details`, turns SQLite rule failures into `409`, and answers `500` in general words with no stack trace.
- Request IDs come from the `x-request-id` header or are made up by the server. They go back in the response header and appear in logs and error bodies.
- Request logs hold the method, path, status, duration, and request ID. Never bodies or passwords.

## Security checklist

- Argon2id hashes. Password hashes never leave the users repository layer.
- JWT secret checked at startup (minimum 32 characters). Never committed to Git.
- Login required by default, through the global JWT guard.
- Role comes from the database, not from the token or the request body.
- Rate limiting on the login and register endpoints.
- Helmet (safety headers) and a CORS allowlist (only listed websites may call the API from a browser).
- Parameterized Drizzle queries (values are passed safely, never pasted into SQL text).
- Search treats `%` and `_` as normal characters, not patterns, so they cannot widen a search.
- Login errors stay vague, so attackers cannot tell which emails exist.
- Swagger is exposed for the assessment. In a real deployment it should be protected or turned off.
- No secrets, database files, or `.env` files in Git.

## Testing strategy

- Unit tests: the auth service (duplicate email, wrong password, good login) and the properties service (filters, paging, not found), using fake repositories (mocks) instead of a real database.
- End-to-end (e2e) tests: a real Nest app on a real SQLite test database (`:memory:`, gone when the tests end). Migrations run first, and tables are cleared between test groups. They cover register, then login, then `me`; create/read/update/delete; who may do what (`401` with no login, `403` for members, success for admin); validation; `404`; duplicate email (`409`); filters; and paging.
- `pnpm test`, `pnpm test:e2e`, `pnpm lint`.

## Mobile architecture

- Expo Router handles navigation by files. A stack (screens pushed on top of each other) holds the listing and detail routes.
- TanStack Query holds server data in the app: caching (keeping data around so it loads faster), retries, pull-to-refresh, and the loading/error states.
- `expo-image` loads photos, with caching, transitions, and placeholders.
- Keystone tokens live in `src/theme/`. Plain `StyleSheet` styling. No UI kit, no state library, no NativeWind.
- API base URL comes from `EXPO_PUBLIC_API_URL`. Use `localhost` on the iOS simulator, `10.0.2.2` on the Android emulator, and your computer's LAN IP (its address on your Wi-Fi) on a real phone.
- Phone-first layout. On tablets the listing goes two columns (700px and wider) with a maximum content width.
- The login session lives in `src/lib/auth.tsx`. The token is held in memory for API calls and saved with SecureStore on phones (the web build uses `localStorage`, demo only). The profile icon opens login and register. Signed-in admins also get the New, Edit and Delete controls (`AdminGate` hides the forms from non-admins, and the server blocks them with `403` anyway).

## Out of scope for v1

File uploads (including picking photos from the gallery; listing photos are pasted links), refresh tokens, password reset, email verification, soft delete, history logs, multi-tenancy (many separate organisations in one system), payments, favourites, messaging, and deployment automation. Each one is written down in the assessment checklist as a deliberate boundary.
