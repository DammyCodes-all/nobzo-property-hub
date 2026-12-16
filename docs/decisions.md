# Decisions

Short records of why things were built the way they were. Each one gives the background, the decision, and what it means in practice. Update this file when a decision changes.

---

## ADR-001: SQLite for v1, with a repository seam for PostgreSQL

Status: Accepted (2026-12-16)

Context: The brief needs a working database with as little setup as possible. The original stack note mentioned PostgreSQL, but SQLite was chosen for a simple project, and the database had to be swappable later. Drizzle's SQLite and Postgres tools use different schema builders, column types and migration output, so the business code cannot just talk to Drizzle everywhere.

Decision: Use SQLite (`better-sqlite3`) in this version. Put repository interfaces (a swap layer between the services and the database) in the middle, so the business code never depends on SQLite itself. Keep the data shapes the API uses neutral, so they do not care which database sits behind them.

Consequence: Local setup is one file, with no database server to install. Moving to Postgres later means a Postgres schema, migrations, and new repository code, but the services, controllers, API shapes and mobile app stay the same. That is a real swap, not a setting you flip. PGlite (a version of Postgres that runs inside the app, with no server) was considered as a way to keep the Postgres dialect with zero setup, but SQLite was the choice.

---

## ADR-002: Modular monolith, not microservices

Status: Accepted

Context: The brief is one list of properties, with login and a mobile app.

Decision: One NestJS application (a modular monolith: one app, split into modules) with `Auth`, `Users`, `Properties`, `Health`, `Config`, and `Database` modules.

Consequence: Clear separations without network calls between parts, updates that span services, or extra things to deploy. Nest keeps the modules apart, and the repository interfaces keep the database behind a swap layer.

---

## ADR-003: Argon2id and access-only JWTs

Status: Accepted

Context: The brief requires login and basic role checks. It does not require refresh tokens, password reset, or email verification.

Decision: Store password hashes made with Argon2id. Login tokens (JWTs) last 1 hour, use HS256 signing, and check who issued them and who they are for (issuer and audience). The token carries only the user id. Each time a signed-in request comes in, the user is loaded fresh from the database. There are no refresh tokens in this version.

Consequence: If a user is deleted or their role changes, it applies straight away. The cost is one quick lookup per signed-in request. People log in again when the hour runs out. Refresh tokens (longer-lived tokens that renew a login without asking for the password again) are future work. Nothing here pretends they exist.

---

## ADR-004: Role-based authorization; public reads, admin writes

Status: Accepted

Context: The brief says people view available properties, and it requires basic role checks. A property system needs a clear difference between people browsing and people managing the listings.

Decision: Roles are `USER` and `ADMIN`. Registration always creates a `USER`. A signup request can never set its own role. The admin account is created by the seed script. Reading properties is public. Creating, updating and deleting them requires `ADMIN`.

Consequence: Registration always makes a normal member, so the mobile app only shows the admin tools to admins, and the server blocks members who try to write. Rules based on ownership (only the person who created a listing may edit it) and an `AGENT` role are out of scope.

---

## ADR-005: UUIDs stored as text in SQLite

Status: Accepted

Context: SQLite has no built-in UUID type. Plain number ids would reveal how many records exist, and they are less convenient if the database changes later.

Decision: Store UUID strings made by `crypto.randomUUID()` in `text` primary keys (the main id column).

Consequence: Ids are safe to put in web addresses and can move to Postgres `uuid` columns later. The cost is slightly bigger indexes than plain numbers. At this size, that does not matter.

---

## ADR-006: Money as integer minor units

Status: Accepted

Context: You cannot store money as decimals safely, and naira property prices are large numbers.

Decision: Store `price_minor` as a whole number of kobo, with a three-letter currency code beside it. The mobile app turns it back into a naira price for display.

Consequence: No rounding drift (the amount never creeps up or down by a fraction). ₦250,000,000 is 25,000,000,000 kobo. SQLite integers hold 64 bits, so that fits. A 32-bit integer would run out of room. Anyone using the API has to know prices are in kobo. The Swagger examples say so plainly.

---

## ADR-007: Images are URLs, not uploads

Status: Accepted

Context: The brief asks for property photos in the app. Storing uploaded files, handling them, cleaning up after deletes, and setting up a content delivery service (CDN, a service that serves files near visitors) are all outside what this assessment is really about.

Decision: Store 1 to 10 image links per property. In SQLite they sit as JSON text (a JSON list inside the row). Seed data uses remote Unsplash links.

Consequence: No storage setup needed. Admins have to host the images somewhere else and paste the links. Uploading files directly is future work.

---

## ADR-008: Hard delete in v1

Status: Accepted

Context: The brief asks for delete. Soft delete (hiding a row instead of removing it) adds filtering everywhere, a way to bring listings back, and rules about history.

Decision: Deleting a property removes the row for good and answers `204` (success, with nothing to send back).

Consequence: Delete stays simple and predictable, like normal CRUD. There is no undo and no history. Soft delete is a production concern for later. This version does not pretend it exists.

---

## ADR-009: Single repository, independent pnpm apps

Status: Accepted

Context: The project has a backend and a mobile app that share no running code. pnpm was the package manager choice.

Decision: One Git repository with `backend/`, `mobile/`, and `docs/`. Each app has its own `package.json` and `pnpm-lock.yaml`. No pnpm workspace (the two apps are not tied together into one install).

Consequence: A reviewer can install and run either app on its own. There is no shared types package, so the mobile app declares the API shapes it needs. If shared shapes ever become worth it, generate them from the OpenAPI document instead of tying the apps together with a workspace.

---

## ADR-010: Keystone design direction

Status: Accepted (user-approved, refined)

Context: The first design used a warm cream background, Fraunces headings, and terracotta. That mix is a common look for AI-made designs, and the design guide used here bans small labels sitting above headings.

Decision: Keep the warm, editorial feel, but change the details: Gloock for headings, Archivo for everything else, a deeper laterite accent, cards with a border only, and no small label above headings. The design system is called Keystone. The app is called Nobzo Property Hub.

Consequence: The app still feels warm and focused on property, without looking like a stock AI design. All screen work follows `docs/design-system.md`. The visual preview is `docs/design-system.html`.

Revision (user review, same day): After review, white surfaces on cream felt summery. Keystone moved to a dark palette: deep warm-charcoal background, ivory text, a lighter laterite, and dark-tinted badge colours. The fonts stayed Gloock and Archivo. The boxed spec grid became an open spec rail (values along a hairline with end ticks and hairline dividers, no cell boxes). The design files were updated to match. Green was then taken out of buttons and the app icon at the user's request. Selected filters were ivory for a while, then switched to laterite, which is now the main action colour. The icon became a charcoal tile with an ivory N. Green is left only on the available badge, where it carries meaning.
