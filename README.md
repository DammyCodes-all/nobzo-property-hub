# Nobzo Property Hub

This is my submission for the NOBZO Verse Limited full-stack developer internship. It is a small property app with a backend API and a mobile client.

Anyone can open the app and browse the available listings. Search, filters, photos and full details all work without an account. People can also register and log in inside the app. Only the admin account can add, edit or delete listings, and that rule is enforced by the server too. Hiding the buttons in the app is just a convenience.

The API is NestJS with TypeScript, Drizzle, SQLite, JWT login and Swagger docs. The mobile app is React Native with Expo. Both run locally. Setup is below.

## Screenshots

| Listing | Property detail |
|---|---|
| <img src="docs/screenshots/listing.jpg" width="300" alt="Property listing screen"> | <img src="docs/screenshots/property-detail.jpg" width="300" alt="Property detail screen"> |

| Admin login | New property form |
|---|---|
| <img src="docs/screenshots/login.jpg" width="300" alt="Login screen"> | <img src="docs/screenshots/create-property.jpg" width="300" alt="Create property form"> |

| API documentation (Swagger) |
|---|
| <img src="docs/screenshots/swagger.jpg" width="300" alt="Swagger API documentation"> |

## Demo accounts

`pnpm db:seed` in the backend creates these accounts. They only exist for local testing.

| Account | Email | Password | What it can do |
|---|---|---|---|
| Admin | `admin@nobzo.test` | `Admin123!` | Browse, and add / edit / delete listings in the app |
| Member | `user@nobzo.test` | `User123!` | Browse only (the server returns 403 if it tries to write) |

Accounts made through **Create account** in the app are always members. You cannot register an admin account. The admin above is created by the seed script.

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

`db:seed` is safe to run again. It resets the demo database to the same 2 accounts and 8 properties: 7 available and 1 rented.

### 2. Mobile app

```bash
cd mobile
pnpm install
cp .env.example .env
# Edit .env. EXPO_PUBLIC_API_URL must point at the backend from the device's point of view:
#   iOS simulator:        http://localhost:3000/api/v1
#   Android emulator:     http://10.0.2.2:3000/api/v1
#   Physical phone:       http://YOUR-LAN-IP:3000/api/v1   (same Wi-Fi as the computer)
pnpm start
```

Scan the QR code with Expo Go, press `i`/`a` for a simulator or emulator, or `w` for the web. If you change `.env`, restart `pnpm start`. Expo only reads it at startup. The backend also has to be running and reachable from the device.

## Try it in the app (2-minute demo)

1. Search for "Lekki" and tap the **Apartments** filter. Pull to refresh, open a listing, swipe through the photos, and check the price, beds, baths, area and description.
2. Tap the profile icon in the top right and log in as admin with `admin@nobzo.test` / `Admin123!`. A dot appears on the icon, and a **New property** button shows up on the home screen.
3. Tap **New property** and fill in the form. Price goes in naira, area in m². Leave beds and baths blank for land, and paste in photo links. Tap **Create property**. The new listing opens straight away, and it is also in the home list.
4. On the detail page, tap **Edit**, change the price or the title, then **Save changes**.
5. Tap **Delete** and confirm. The listing is gone.
6. Sign out and log in as the member account, or create a fresh account. New, Edit and Delete are not there. If a member tries to write anyway, the server returns 403.
7. Search for text that will not match anything to see the empty state. Stop the backend, then pull to refresh to see the error state and its retry button.

You can also open Swagger at `/docs` and try the same endpoints by hand. Anything you can do there, the app can do too.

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

Successful responses look like `{ data, meta? }`. Errors use a single shape with `statusCode`, `message`, optional validation `details`, `path`, `timestamp` and a `requestId`. See `docs/api.md` for the details. Passwords are hashed with Argon2id and never sent back in a response. Login and register have rate limits per IP.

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

SQLite sits behind a repository layer. The services talk to `PropertiesRepository` and `UsersRepository`, not to Drizzle directly. Moving to PostgreSQL later would mean writing a new schema, new migrations and new repository code. The API, services and app would stay the same, but it is not a one-line driver switch, and I am not going to claim it is one.

Every route needs a JWT login unless it is marked `@Public()`. Writes need the `ADMIN` role on top of that. The check happens on the server for every request.

Tokens last 1 hour. There are no refresh tokens in this version. On a phone the token is kept with `expo-secure-store`, which uses the iOS Keychain or Android Keystore. The web build uses `localStorage` instead. That is fine for a local demo, nothing more.

Prices are stored as whole kobo in `priceMinor`. ₦250,000,000 becomes `25000000000`, and the phone formats it back for display. Areas are stored in m². Buildings show in m². Land shows in plots or acres instead, 1 plot to 600 m². Only the display changes. The stored number stays in m².

Photos are links, not uploads. A listing holds between 1 and 10 image URLs, which the admin pastes into the form, previews and can remove. There is no file upload endpoint in this version.

Deleting a property removes it for good, after a confirmation in the app. There is no soft delete and no audit log here.

## Tests and checks

```bash
# backend: 19 unit tests, 17 end-to-end tests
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

**Keystone** is the name we gave the design system. It is dark: a warm charcoal background, ivory text and no white surfaces. Laterite, a clay orange, is the colour the app uses for its main buttons, selected filters and focus rings. Headlines use Gloock. Everything else uses Archivo, with fixed-width numbers for prices and specs so columns line up. Green only shows up on the available badge, where it means something. Land is shown in plots or acres, buildings in m².

- [`docs/design-system.md`](docs/design-system.md): tokens, components, screen patterns
- [`docs/design-system.html`](docs/design-system.html): visual preview (open in a browser)

## Documentation

- [Architecture](docs/architecture.md): modules, data model, auth model, request lifecycle
- [API contract](docs/api.md): endpoints, envelopes, authorization matrix, curl examples
- [Decisions (ADRs)](docs/decisions.md): why each technology and trade-off was chosen
- [Assessment checklist](docs/assessment-checklist.md): brief requirement to implementation map, with the demo script
- [Backend report](docs/backend-report.md): how the backend was built, phase by phase

## Context

This repo is a submission for the NOBZO Verse assessment. It is not a commercial product. The listings are made up and the photos come from Unsplash under its licence. They are there to show the layout. The app name, wordmark and palette are my own, not official NOBZO assets. NOBZO did not supply any brand assets for this work.
