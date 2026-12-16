# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Stack

Backend: NestJS + TypeScript, Drizzle ORM on SQLite (`better-sqlite3`), JWT, Swagger.
Mobile: React Native + Expo (Expo Router), TypeScript.
Package manager: pnpm, used independently in `backend/` and `mobile/` (no workspace).

## Users

- **Property seekers:** people browsing available homes on a phone. They want to compare price, location, size, and photos quickly, often while on the move.
- **Property administrators:** the people who create and maintain listings. In v1 they work in the mobile app (login required); Swagger/HTTP remains available and enforces the same server-side rules.

## Product Purpose

A simplified property management system built for the NOBZO Verse Limited full-stack internship assessment. It lets the public browse available properties and read their details, and lets an authenticated administrator manage the listing catalogue. Success means the complete flow is easy to demo, easy to explain, and visibly well engineered.

## Positioning

This is an assessment project, not a commercial product. Its differentiator is engineering quality: a small, typed API with a clean module boundary, a real authorization model, documented endpoints, and a design-led mobile client. Do not invent customers, benchmarks, pricing claims, or capabilities the app does not have.

## Operating Context

- Local demo: Expo Go on a phone or emulator, API on the local network, Swagger at `/docs`.
- Seed data provides a demo admin, a demo user, and realistic Nigerian property listings with photography.
- The mobile app is the whole demo: browsing for everyone, registration/login for members, and create/edit/delete listings for admins — all in the app, with the server enforcing admin-only writes.
- The repository is submitted as a GitHub project with a README, API docs, and screenshots/video.

## Capabilities and Constraints

- Property CRUD with validation and consistent errors.
- Public reads; `ADMIN` writes; `USER` read-only.
- In-app registration/login with a persisted session (SecureStore on phones); admins create/edit/delete listings from the phone.
- Email/password registration and login, Argon2id hashing, JWT access tokens.
- Pagination, search, city/type/status filters, and sorting on the listing endpoint.
- Swagger documentation with bearer auth.
- Mobile listing and detail screens with loading, error, and empty states.
- SQLite is the database for v1. Business logic depends on repository interfaces so a PostgreSQL implementation can be added without changing services, controllers, or API contracts. The swap is not a one-line driver change: it requires a Postgres schema, migrations, and repository implementations.
- Out of scope for v1: file uploads (images are pasted URLs in the app form), refresh tokens, password reset, email verification, soft delete, audit logs, multi-tenancy, payments, favourites, messaging.
- No official NOBZO logo, brand guide, or real listing data was supplied. The app name and visual system are proposals for this assessment.

## Brand Commitments

- The assessment is for NOBZO Verse Limited. The demo product is named **Nobzo Property Hub**.
- The internal design system is named **Keystone**.
- No official brand assets exist; do not present the proposed wordmark or palette as NOBZO's official identity.

## Evidence on Hand

- `TECHNICAL ASSESSMENT.pdf` (the brief).
- Synthetic seed data: locations, prices, and descriptions are illustrative, not real listings.
- Photography: Unsplash images used under the Unsplash licence; local copies live in `docs/assets/images/` for the design preview.
- No real testimonials, customers, metrics, or commercial claims.

## Product Principles

1. **Complete over broad.** A small feature set that works end to end beats a large unfinished one.
2. **The API is the contract.** DTOs, status codes, errors, and Swagger must agree.
3. **Secure by default.** Protected routes are the default; public routes opt out explicitly.
4. **Explainable engineering.** Every abstraction must have a reason the candidate can defend in review.
5. **The interface earns trust.** Calm hierarchy, real content, honest states, no decorative noise.

## Accessibility & Inclusion

- WCAG AA contrast for text and controls.
- Minimum 44pt touch targets.
- Dynamic type support; layouts must not depend on fixed text heights.
- Status is conveyed by text as well as colour.
- Reduced-motion support; no essential information depends on animation.
- Screen-reader labels for images, icons, and controls.
