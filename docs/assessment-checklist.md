# Assessment Checklist

This file maps what the brief asked for to what is in this project. The statuses were checked against the running system: the backend test suites, plus a full click-through of the mobile app in a phone-sized browser window.

Statuses used here: `planned`, `in progress`, `done`, `verified`.

## Backend

| Requirement | Implementation | Demo | Status |
|---|---|---|---|
| RESTful create | `POST /api/v1/properties`, admin only | In-app **New property** form, or Swagger “Try it out” | verified |
| RESTful read | `GET /api/v1/properties`, `GET /api/v1/properties/:id` | Mobile listing/detail, Swagger | verified |
| RESTful update | `PATCH /api/v1/properties/:id`, admin only | In-app **Edit** on the detail page | verified |
| RESTful delete | `DELETE /api/v1/properties/:id`, admin only | In-app **Delete** with confirmation | verified |
| Authentication | Register/login, Argon2id, JWT | In-app login/register screens | verified |
| Basic authorization | `USER` and `ADMIN` roles, login checked on every route, role checked on writes | Member sees no admin tools; server returns 403 | verified |
| Database models | `users`, `properties`, indexes, constraints | Schema in `docs/architecture.md` | verified |
| Input validation | Request checks (`class-validator`) applied everywhere; unknown fields rejected | Bad payload gives a clean 400 with details | verified |
| Error handling | One error handler, same error shape everywhere, request IDs on errors | 400/401/403/404/409 cases in e2e tests | verified |
| API documentation | Swagger at `/docs`, `docs/api.md`, OpenAPI export | Open `/docs`, authorize, execute | verified |

## Mobile

| Requirement | Implementation | Demo | Status |
|---|---|---|---|
| React Native (Expo) | Expo app with Expo Router | Expo Go / simulator / web | verified |
| Property listing | Listing screen with search, type filters, cards | Home screen | verified |
| Property details | Detail screen with title, description, price, location, images | Tap a card | verified |
| Backend integration | Typed API client, so app and server agree on the data shape | Real seeded data | verified |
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
| Technical implementation and functionality | Full create/read/update/delete plus login in the API *and* the app; 19 unit and 17 end-to-end backend tests; the full mobile flow clicked through by hand |
| Code quality and project structure | Nest backend split into modules, thin controllers (they only check input and reply), typed request shapes, a database swap layer, strict TypeScript, linting on both apps |
| Database design and API integration | Tables with rules and indexes, paged lists, a typed app client, one documented error shape |
| Problem-solving and debugging | Decisions written down, a request ID on every error, steady error replies, end-to-end tests covering who may do what |
| Security and error handling | Argon2id password hashing, login tokens, role checks, rate limits, saved sessions on phones, errors that never leak insides |
| Documentation and presentation | README with screenshots, architecture, decision records (ADRs), design system, this checklist, Swagger, demo script below |

## Deliberate boundaries

These are left out on purpose. They are written down here so nobody mistakes them for things we forgot:

- File uploads / gallery photo picking (images are pasted URL links, 1–10 per listing).
- Refresh tokens, password reset, email verification.
- Soft delete, audit logs, multi-tenancy.
- Payments, favourites, messaging.
- Production deployment automation.

## Demo script (app-first, ~3 minutes)

1. Start the backend (`pnpm db:migrate && pnpm db:seed && pnpm start:dev`), then the mobile app (`pnpm start`, Expo Go or web).
2. Home screen: search "Lekki", tap **Apartments**, pull to refresh. Open the Lekki duplex and show the gallery, price, beds and baths, 420 m², and description.
3. Tap the profile icon (top right). Log in as admin (`admin@nobzo.test` / `Admin123!`). Note the dot on the icon and the **New property** button.
4. Tap **New property** and fill in the form (leave beds and baths blank on a land listing to show plots). Save, and the new home opens and appears on the home list.
5. On that detail page: tap **Edit**, change the price, save. Then **Delete** and confirm. It disappears everywhere.
6. Sign out (profile icon, then **Sign out**). Create an account with a fresh email under **Create account**. You land on the home screen with no admin tools. Open the account screen to show the Member badge.
7. States: nonsense search → empty state; stop the backend, pull to refresh → error state with retry.
8. If asked: open Swagger at `/docs`. Those are the same endpoints the app just used, and the lock icons show which ones are admin-only. Close with the README test commands.
