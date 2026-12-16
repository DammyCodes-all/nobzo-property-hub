# Architecture

Status: implemented. Backend phases 1–4 and mobile phases 5–7 are built and verified; see `docs/assessment-checklist.md` for the requirement map.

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

The backend is a **modular monolith**. The assessment is one CRUD domain with authentication; splitting it into services would add network calls, deployment steps, and distributed failure modes without a product reason. Nest modules provide the boundaries, and repository interfaces provide the database seam.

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
| `ConfigModule` | Load `.env`, validate with Joi, fail fast | — |
| `DatabaseModule` | Open SQLite, enable pragmas, provide Drizzle | Config |
| `UsersModule` | User lookup/creation; provides `UsersRepository` binding | Database |
| `AuthModule` | Register/login/me, Argon2id, JWT strategy, token issuing | Users |
| `PropertiesModule` | CRUD, filters, pagination, response mapping | Database |
| `HealthModule` | DB-backed health check | Database |

`AppModule` imports the feature modules and registers the global guards and throttler.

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

The exception filter and validation configuration live in `app.setup.ts`, which is called by `main.ts` and by the e2e bootstrap. Tests therefore exercise the same pipes and error shape as the running app.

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

Indexes: `status`, `city`, `price_minor`, `created_at`. Check constraints on the enum-like text columns and positive price/area.

### Why these choices

- **SQLite now.** One file, no server, trivial local setup. WAL mode and foreign keys are enabled per connection.
- **UUIDs as text.** Safe to expose, portable to Postgres `uuid`. SQLite has no native UUID type.
- **Timestamps as integer milliseconds.** Drizzle maps them to `Date`; the API serializes ISO strings.
- **Images as JSON text.** SQLite has no array type. The repository maps the JSON string to `string[]`; Postgres can use `text[]` or `jsonb`.
- **Enums as text plus checks.** SQLite has no enum type. TypeScript unions and database checks both enforce the values.
- **Money as integer kobo.** Avoids floating point. SQLite integers are 64-bit, so ₦250,000,000 (25,000,000,000 kobo) is safe.
- **Hard delete.** Matches CRUD scope. Soft delete and audit logs are future work.

## Repository seam

Services depend on interfaces, not Drizzle:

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

The SQLite implementation lives in `modules/properties/repositories/sqlite-properties.repository.ts` and imports Drizzle. The service injects `PROPERTIES_REPOSITORY`. This is the only abstraction added for swappability; it also makes the service unit-testable without a database.

**PostgreSQL swap path:** add `src/database/postgres/` with a Postgres schema and migrations, implement the same repository interfaces with the Postgres driver, and change the provider binding. Domain types, services, controllers, DTOs, and the mobile client stay unchanged. This is real work, not an environment-variable toggle.

## Authentication and authorization

- Registration accepts `name`, `email`, `password`; it always creates a `USER`. The role is never read from the request.
- Passwords are hashed with Argon2id. Login errors are generic.
- Access tokens are HS256 JWTs, 1 hour, with `iss` and `aud` checks. Payload contains `sub` only.
- `JwtStrategy.validate()` loads the user from the database, so deleted users and role changes take effect immediately.
- A global `JwtAuthGuard` protects all routes. `@Public()` marks the exceptions: register, login, property reads, health.
- `RolesGuard` reads `@Roles(...)` metadata. Property writes require `ADMIN`.
- Login and registration are rate-limited more tightly than the global default.
- No refresh tokens, password reset, or email verification in v1. These are documented limitations.

## API surface

See `docs/api.md` for the full contract. Summary:

- `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me`
- `GET /api/v1/properties`, `GET /api/v1/properties/:id`
- `POST /api/v1/properties`, `PATCH /api/v1/properties/:id`, `DELETE /api/v1/properties/:id`
- `GET /api/v1/health`

Success responses use `{ "data": ... }`; lists add `meta`. Errors use a flat envelope with `statusCode`, `error`, `message`, optional `details`, `path`, `timestamp`, and `requestId`.

## Validation and error handling

- Global `ValidationPipe`: `whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`. Unknown fields are rejected, which prevents mass assignment.
- DTOs use `class-validator` and explicit `@ApiProperty` decorators.
- UUID path params are validated before reaching the service.
- The exception filter normalizes `HttpException` responses, maps validation errors to `details`, maps SQLite constraint errors to `409`, and returns a generic `500` without a stack trace.
- Request IDs are accepted from `x-request-id` or generated, returned in the response header, and included in logs and error bodies.
- Request logs contain method, path, status, duration, and request ID; never bodies or passwords.

## Security checklist

- Argon2id hashes; password hashes never leave the users repository.
- JWT secret validated at startup (minimum 32 characters); never committed.
- Secure-by-default global JWT guard.
- Role from the database, not from the token or request body.
- Rate limiting on credential endpoints.
- Helmet and a CORS allowlist.
- Parameterized Drizzle queries; no raw SQL with user input.
- Search wildcard escaping.
- Generic login errors to reduce account enumeration.
- Swagger exposed for the assessment; documented as something to protect or disable in production.
- No secrets, database files, or `.env` files in Git.

## Testing strategy

- **Unit:** auth service (duplicate email, wrong password, successful login), properties service (filters, pagination, not-found) with repository mocks.
- **E2E:** a real SQLite test database (`:memory:`), migrations applied, tables truncated between suites. Covers register → login → me, CRUD, authorization matrix (`401`, `403`, admin success), validation, `404`, duplicate email `409`, filters, and pagination.
- `pnpm test`, `pnpm test:e2e`, `pnpm lint`.

## Mobile architecture

- Expo Router for file-based navigation; a stack with listing and detail routes.
- TanStack Query for server state, caching, retries, pull-to-refresh, and loading/error states.
- `expo-image` for caching, transitions, and placeholders.
- Keystone tokens in `src/theme/`; plain `StyleSheet`; no UI kit, no state library, no NativeWind.
- API base URL from `EXPO_PUBLIC_API_URL`. Document `localhost` (iOS simulator), `10.0.2.2` (Android emulator), and the machine's LAN IP (physical device).
- Phone-first layout; two-column listing on tablets (≥700px) with a maximum content width.
- Auth session in `src/lib/auth.tsx`: the access token is held in memory for API calls and persisted with SecureStore on phones (web build: `localStorage`, demo only). The profile icon opens login/register; signed-in admins additionally get New/Edit/Delete UI (`AdminGate` hides forms from non-admins, and the server enforces the same rule with 403).

## Out of scope for v1

File uploads (including picking photos from the gallery; listing photos are pasted URLs), refresh tokens, password reset, email verification, soft delete, audit logs, multi-tenancy, payments, favourites, messaging, deployment automation. Each is listed in the assessment checklist as a deliberate boundary.
