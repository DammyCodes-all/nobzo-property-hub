# Nobzo Property Hub

A full-stack property management system built for the **NOBZO Verse Limited Full-Stack Developer Internship assessment**.

Anyone can browse available properties in the mobile app — search, filters, photos, prices, sizes and full details. Accounts live in the same app: visitors can register and log in, and the **admin account can create, edit and delete listings entirely from the phone**. The server enforces the same rules (only admins may write), so hiding buttons in the app is a convenience, not the security boundary.

The backend is a NestJS REST API (TypeScript, Drizzle ORM, SQLite, JWT auth, Swagger). The mobile client is React Native + Expo with a typed API client and TanStack Query. Everything below runs locally with two commands per app.

## Screenshots

| Listing | Property detail |
|---|---|
| <img src="docs/screenshots/listing.jpg" width="300" alt="Property listing screen"> | <img src="docs/screenshots/property-detail.jpg" width="300" alt="Property detail screen"> |

| Admin login | New property form |
|---|---|
| <img src="docs/screenshots/login.jpg" width="300" alt="Login screen with demo accounts"> | <img src="docs/screenshots/create-property.jpg" width="300" alt="Create property form"> |

| API documentation (Swagger) |
|---|
| <img src="docs/screenshots/swagger.jpg" width="300" alt="Swagger API documentation"> |

## Demo accounts

Seeded by `pnpm db:seed` in the backend. Use these to try the app — they are for the local demo only.

| Account | Email | Password | What it can do |
|---|---|---|---|
| Admin | `admin@nobzo.test` | `Admin123!` | Browse, and add / edit / delete listings in the app |
| Member | `user@nobzo.test` | `User123!` | Browse only (the server returns 403 if it tries to write) |

New accounts created with **Create account** in the app are members, never admins. There is deliberately no way to register an admin — the admin account is seeded by the server owner.

## Quick start

You need Node.js 20+ and [pnpm](https://pnpm.io). The backend and mobile apps install independently (there is no workspace).

### 1. Backend (API + database)

```bash
cd backend
cp .env.example .env
# Edit .env and set a real JWT_SECRET (minimum 32 characters), e.g.:
#   openssl rand -hex 32
pnpm install
pnpm db:migrate
pnpm db:seed
pnpm start:dev
```

- API: `http://localhost:3000/api/v1`
- Interactive API docs (Swagger): `http://localhost:3000/docs`
- Health check: `http://localhost:3000/api/v1/health`

`db:seed` calls itself idempotent — re-running it resets the demo database to the same 2 accounts and 8 properties (7 available, 1 rented).

### 2. Mobile app

```bash
cd mobile
pnpm install
cp .env.example .env
# Edit .env — EXPO_PUBLIC_API_URL must point at the backend from the device's point of view:
#   iOS simulator:        http://localhost:3000/api/v1
#   Android emulator:     http://10.0.2.2:3000/api/v1
#   Physical phone:       http://YOUR-LAN-IP:3000/api/v1   (same Wi-Fi as the computer)
pnpm start
```

Then scan the QR code with **Expo Go**, press `i`/`a` for a simulator/emulator, or `w` for the web build. Restart `pnpm start` after changing `.env` — Expo reads it only at startup. The backend must be running and reachable from the device.

## Try it in the app (2-minute demo)

1. **Browse.** Search "Lekki", tap the **Apartments** filter, pull to refresh, open a property — swipe the photo gallery, check price, beds/baths, area and description.
2. **Log in as admin.** Tap the profile icon (top right) → log in with `admin@nobzo.test` / `Admin123!`. The icon gains a dot and a **New property** button appears on the home screen.
3. **Add a listing.** Tap **New property**, fill the form (price in ₦, area in m², beds/baths left blank for land, photo links pasted in), tap **Create property** — the new listing opens and also appears in the home list.
4. **Edit it.** On the detail page tap **Edit**, change the price or title, **Save changes**.
5. **Delete it.** Tap **Delete**, confirm — the listing is gone for everyone.
6. **Member view.** Sign out, log in as the member account (or **Create account** with a new email). No New/Edit/Delete tools anywhere — and if you try anyway, the server answers 403.
7. **States.** Search for nonsense text to see the empty state; stop the backend and pull to refresh to see the error state with retry.

Swagger (`/docs`) is there if you want to inspect the same endpoints directly — everything it can do, the app can do too.

## API at a glance

Base URL: `http://localhost:3000/api/v1`. Full contract: [`docs/api.md`](docs/api.md). Interactive docs: `http://localhost:3000/docs` (or the exported `backend/openapi.json`).

| Method & path | Who | What |
|---|---|---|
| `POST /auth/register` | Public | Create a member account |
| `POST /auth/login` | Public | Log in, returns a 1-hour JWT |
| `GET /auth/me` | Signed in | Current user |
| `GET /properties` | Public | List with `status`, `propertyType`, `city`, `q`, `sort`, `page`, `limit` |
| `GET /properties/:id` | Public | One property |
| `POST /properties` | **Admin** | Create a property |
| `PATCH /properties/:id` | **Admin** | Update a property |
| `DELETE /properties/:id` | **Admin** | Delete a property |
| `GET /health` | Public | API + database status |

Success responses use `{ data, meta? }`; errors use one envelope with `statusCode`, `message`, optional validation `details`, `path`, `timestamp` and a `requestId` (see `docs/api.md`). Passwords are hashed with Argon2id and never returned. Login and register are rate-limited per IP.

## Project structure

```text
nobzo-property-hub/
├── backend/                  # NestJS API
│   ├── src/
│   │   ├── modules/          # auth, users, properties, health
│   │   ├── common/           # guards, filter, interceptor, decorators
│   │   ├── database/         # SQLite client + Drizzle schema
│   │   └── config/           # environment validation
│   ├── scripts/              # migrate, seed, OpenAPI export
│   ├── test/                 # end-to-end API tests
│   └── openapi.json          # exported Swagger document
├── mobile/                   # Expo + React Native client
│   └── src/
│       ├── app/              # routes: listing, detail, login, register, new, edit
│       ├── components/       # Keystone UI: buttons, chips, fields, cards, form
│       ├── hooks/            # TanStack Query data hooks
│       ├── lib/              # typed API client, auth session, formatting
│       └── theme/            # Keystone tokens + typography
├── docs/                     # architecture, decisions, API contract, design system
│   └── screenshots/          # screenshots used above
├── PRODUCT.md                # product truth for new sessions
└── AGENTS.md                 # engineering guide for agents/new sessions
```

## Decisions worth knowing

- **SQLite behind a repository seam.** Services depend on `PropertiesRepository` / `UsersRepository` interfaces, never on Drizzle. Moving to PostgreSQL later means new schema + migrations + repository implementations — the API, services and mobile app stay unchanged. It is *not* a one-line driver switch, and we don't claim otherwise.
- **Secure by default.** A global JWT guard protects every route; public reads opt out explicitly with `@Public()`. Writes additionally require the `ADMIN` role, enforced on the server.
- **Sessions.** Access tokens last 1 hour (no refresh tokens in v1). On a phone the token is stored with `expo-secure-store` (iOS Keychain / Android Keystore); the web build falls back to `localStorage`, which is demo-only.
- **Money and size.** Prices are stored as integer kobo (`priceMinor` — ₦250,000,000 is `25000000000`) and formatted on the phone. Areas are stored in m²; buildings display in m² and land displays in plots/acres (1 plot = 600 m²) — formatting only, the stored value never changes.
- **Photos are links, not uploads (v1).** A listing carries 1–10 image URLs. The admin form pastes, previews and removes them; there is no file-upload endpoint yet.
- **Hard delete.** Deleting a property removes it permanently (confirmed in the app first). No soft delete or audit log in v1.

## Tests and checks

```bash
# backend — 19 unit tests, 17 end-to-end tests
cd backend
pnpm test          # unit
pnpm test:e2e      # end-to-end (full HTTP + auth matrix)
pnpm lint
pnpm typecheck
pnpm build

# mobile
cd mobile
pnpm typecheck
pnpm lint
```

## Design

**Keystone** — a dark architectural editorial system: deep warm-charcoal ground, ivory type, laterite as the dominant action colour (primary buttons, selected chips, focus rings), Gloock for display type and Archivo for UI, tabular numerals for prices and specs. No white surfaces; green appears only on the "available" badge, where it carries meaning. Land sizes read in plots/acres, buildings in m².

- [`docs/design-system.md`](docs/design-system.md) — tokens, components, screen patterns
- [`docs/design-system.html`](docs/design-system.html) — visual preview (open in a browser)

## Documentation

- [Architecture](docs/architecture.md) — modules, data model, auth model, request lifecycle
- [API contract](docs/api.md) — endpoints, envelopes, authorization matrix, curl examples
- [Decisions (ADRs)](docs/decisions.md) — why each technology and trade-off was chosen
- [Assessment checklist](docs/assessment-checklist.md) — brief requirement → implementation map, with the demo script
- [Backend report](docs/backend-report.md) — how the backend was built, phase by phase

## Context

This repository is an assessment submission for NOBZO Verse Limited, not a commercial product. Seed listings are synthetic; photography is from Unsplash (Unsplash licence) and illustrative only. The app name, wordmark and palette are proposals — no official NOBZO brand assets were supplied.
