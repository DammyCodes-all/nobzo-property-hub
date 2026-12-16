# Assessment Checklist

Map of the NOBZO technical assessment to this project. Statuses were last verified against the
running system (backend test suites + end-to-end mobile walkthrough in a phone-sized browser).

Status values: `planned`, `in progress`, `done`, `verified`.

## Backend

| Requirement | Implementation | Demo | Status |
|---|---|---|---|
| RESTful create | `POST /api/v1/properties`, admin only | In-app **New property** form, or Swagger “Try it out” | verified |
| RESTful read | `GET /api/v1/properties`, `GET /api/v1/properties/:id` | Mobile listing/detail, Swagger | verified |
| RESTful update | `PATCH /api/v1/properties/:id`, admin only | In-app **Edit** on the detail page | verified |
| RESTful delete | `DELETE /api/v1/properties/:id`, admin only | In-app **Delete** with confirmation | verified |
| Authentication | Register/login, Argon2id, JWT | In-app login/register screens | verified |
| Basic authorization | `USER` / `ADMIN`, global JWT guard, roles guard | Member sees no admin tools; server returns 403 | verified |
| Database models | `users`, `properties`, indexes, constraints | Schema in `docs/architecture.md` | verified |
| Input validation | `class-validator` DTOs, global pipe, whitelist | Bad payload → clean 400 with details | verified |
| Error handling | Global filter, consistent envelope, request IDs | 400/401/403/404/409 cases in e2e tests | verified |
| API documentation | Swagger at `/docs`, `docs/api.md`, OpenAPI export | Open `/docs`, authorize, execute | verified |

## Mobile

| Requirement | Implementation | Demo | Status |
|---|---|---|---|
| React Native (Expo) | Expo app with Expo Router | Expo Go / simulator / web | verified |
| Property listing | Listing screen with search, type filters, cards | Home screen | verified |
| Property details | Detail screen with title, description, price, location, images | Tap a card | verified |
| Backend integration | Typed API client + TanStack Query | Real seeded data | verified |
| Loading state | Skeleton cards, detail skeleton | Throttle network / slow server | verified |
| Error state | Error panel with retry | Stop API, pull to refresh | verified |
| Empty state | Centred empty panel with clear filters | Search for nonsense | verified |
| Login & register | Login screen (becomes account screen when signed in), register screen, persistent session | Profile icon, top right | verified |
| Admin CRUD in app | New/Edit/Delete for admins only; members see none of it | Home **New property** button; detail **Edit/Delete** | verified |

## Submission

| Requirement | Implementation | Status |
|---|---|---|
| GitHub repository | Public repo `DammyCodes-all/nobzo-property-hub`, `.gitignore`, no secrets tracked | verified |
| README | Overview, screenshots, demo accounts, setup for both apps, in-app demo walkthrough, API table, tests | verified |
| API documentation | Swagger + `docs/api.md` + exported OpenAPI JSON (`backend/openapi.json`) | verified |
| Screenshots / video | `docs/screenshots/` (listing, detail, login, create form, Swagger) embedded in README; demo script below for recording the video | verified (screenshots); video script ready |

## Quality criteria from the brief

| Criterion | How this project addresses it |
|---|---|
| Technical implementation and functionality | Complete CRUD + auth in the API *and* the mobile app; 19 unit + 17 e2e backend tests; full mobile flow walked through end to end |
| Code quality and project structure | Modular Nest app, thin controllers, typed DTOs, repository seam, strict TypeScript, ESLint on both apps |
| Database design and API integration | Normalized tables, constraints, indexes, pagination, typed mobile client, one documented error envelope |
| Problem-solving and debugging | Documented decisions, request IDs on every error, consistent errors, e2e coverage of the auth matrix |
| Security and error handling | Argon2id, JWT, RBAC, rate limits, validation, SecureStore sessions, no leaked internals |
| Documentation and presentation | README with screenshots, architecture, ADRs, design system, this checklist, Swagger, demo script below |

## Deliberate boundaries

These are documented as out of scope, not forgotten:

- File uploads / gallery photo picking (images are pasted URL links, 1–10 per listing).
- Refresh tokens, password reset, email verification.
- Soft delete, audit logs, multi-tenancy.
- Payments, favourites, messaging.
- Production deployment automation.

## Demo script (app-first, ~3 minutes)

1. Start the backend (`pnpm db:migrate && pnpm db:seed && pnpm start:dev`), then the mobile app (`pnpm start`, Expo Go or web).
2. Home screen: search “Lekki”, tap **Apartments**, pull to refresh. Open the Lekki duplex — gallery, price, beds/baths, 420 m², description.
3. Tap the profile icon (top right). Log in as admin (`admin@nobzo.test` / `Admin123!`). Note the dot on the icon and the **New property** button.
4. **New property**: fill the form (leave beds/baths blank on a land listing to show plots), save — the new home opens and appears on the home list.
5. On that detail page: **Edit** the price, save; then **Delete** with confirmation — it disappears everywhere.
6. Sign out (profile icon → **Sign out**). **Create account** with a fresh email: you land on the home screen with no admin tools. Open the account screen to show the Member badge.
7. States: nonsense search → empty state; stop the backend, pull to refresh → error state with retry.
8. If asked: open Swagger at `/docs` — same endpoints the app just used, with the lock icons showing which ones are admin-only. Close with the README test commands.
