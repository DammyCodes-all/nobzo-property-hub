# Assessment Checklist

Map of the NOBZO technical assessment to this project. Update the status as phases land.

Status values: `planned`, `in progress`, `done`, `verified`.

## Backend

| Requirement | Implementation | Demo | Status |
|---|---|---|---|
| RESTful create | `POST /api/v1/properties`, admin only | Swagger “Try it out” or curl | planned |
| RESTful read | `GET /api/v1/properties`, `GET /api/v1/properties/:id` | Swagger, mobile listing/detail | planned |
| RESTful update | `PATCH /api/v1/properties/:id`, admin only | Swagger | planned |
| RESTful delete | `DELETE /api/v1/properties/:id`, admin only | Swagger | planned |
| Authentication | Register/login, Argon2id, JWT | Swagger authorize, curl | planned |
| Basic authorization | `USER` / `ADMIN`, global JWT guard, roles guard | 401/403 matrix | planned |
| Database models | `users`, `properties`, indexes, constraints | `drizzle-kit studio`, schema doc | planned |
| Input validation | `class-validator` DTOs, global pipe, whitelist | Send invalid payload, read error | planned |
| Error handling | Global filter, consistent envelope, request IDs | 400/401/403/404/409 cases | planned |
| API documentation | Swagger at `/docs`, `docs/api.md`, OpenAPI export | Open `/docs`, authorize, execute | planned |

## Mobile

| Requirement | Implementation | Demo | Status |
|---|---|---|---|
| React Native (Expo) | Expo app with Expo Router | Expo Go / simulator | planned |
| Property listing | Listing screen with search, type filters, cards | Home screen | planned |
| Property details | Detail screen with title, description, price, location, images | Tap a card | planned |
| Backend integration | Typed API client + TanStack Query | Real seeded data | planned |
| Loading state | Skeleton cards, detail skeleton | Throttle network | planned |
| Error state | Error panel with retry | Stop API or disable network | planned |
| Empty state | Empty panel with clear filters | Search for nonsense | planned |

## Submission

| Requirement | Implementation | Status |
|---|---|---|
| GitHub repository | One repo, clean commits, `.gitignore`, no secrets | planned |
| README | Overview, architecture, setup, scripts, demo credentials, screenshots | planned |
| API documentation | Swagger + `docs/api.md` + exported OpenAPI JSON | planned |
| Screenshots / video | Listing, detail, states, Swagger, short demo script | planned |

## Quality criteria from the brief

| Criterion | How this project addresses it |
|---|---|
| Technical implementation and functionality | Complete CRUD + auth + mobile flow, e2e tested |
| Code quality and project structure | Modular Nest app, thin controllers, typed DTOs, repository seam, strict TypeScript |
| Database design and API integration | Normalized tables, constraints, indexes, pagination, typed mobile client |
| Problem-solving and debugging | Documented decisions, request IDs, consistent errors, e2e coverage |
| Security and error handling | Argon2id, JWT, RBAC, rate limits, validation, no leaked internals |
| Documentation and presentation | README, architecture, ADRs, design system, checklist, Swagger, demo script |

## Deliberate boundaries

These are documented as out of scope, not forgotten:

- File uploads / image storage (URLs only).
- Refresh tokens, password reset, email verification.
- Mobile login and admin CRUD UI.
- Soft delete, audit logs, multi-tenancy.
- Payments, favourites, messaging.
- Production deployment automation.

## Demo script (to run in Phase 7)

1. Start the API, run migrations and seed.
2. Open Swagger, show the endpoint groups and bearer auth.
3. Register a user; show the password hash never appears in responses.
4. Log in as the demo user; attempt `POST /properties`; show `403`.
5. Log in as the demo admin; create, update, and delete a property.
6. Open the mobile app; show listing, search/filter, pull-to-refresh.
7. Open a property detail; show images, price, location, spec grid, description.
8. Show loading skeletons, an error state (API stopped), and an empty state (nonsense search).
9. Close with the README, architecture doc, and test commands.
