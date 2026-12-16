# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Stack

Backend: NestJS + TypeScript, Drizzle ORM on SQLite (`better-sqlite3`), JWT, Swagger.
Mobile: React Native + Expo (Expo Router), TypeScript.
Package manager: pnpm, used independently in `backend/` and `mobile/` (no workspace).

## Users

- People looking for a home. They browse available listings on a phone and want to compare price, location, size and photos quickly, often while out and about.
- Admins. They add and maintain the listings. In this version they log in and work in the mobile app. Swagger, the by-hand API test page, enforces the same rules on the server.

## Product Purpose

This project was built for the NOBZO Verse Limited full-stack internship assessment. It is a small property system. Anyone can browse available homes and read the details. A logged-in admin can manage the listings. The test for success is simple: the full flow should be easy to show and easy to explain, and the code should hold up when someone reads it.

## Positioning

Treat this as an assessment project, not a product for sale. Its strength is the engineering: a small API where the server and the app agree on the exact data shape, a real login and role system, documented endpoints, and a mobile app with a proper design. Do not invent customers, numbers, prices or features the app does not have.

## Operating Context

- For a local demo: run the API on your computer, open the app with Expo Go on a phone (or an emulator, a fake phone on your computer), and use Swagger at `/docs`.
- Seed data gives the demo a ready admin, a demo member, and made-up Nigerian listings with photos.
- The mobile app is the whole demo: browsing for everyone, registration and login for members, and create, edit and delete for admins, all inside the app. The server checks the same admin-only rule.
- The finished project goes on GitHub with a README, API docs, and screenshots or a video.

## Capabilities and Constraints

- Properties can be created, read, updated and deleted (CRUD), with checks on the input and the same error shape everywhere.
- Public reads; `ADMIN` writes; `USER` read-only.
- People can register and log in inside the app. The login stays saved on the phone. Admins add, edit and delete listings from the phone.
- Email/password registration and login, Argon2id hashing, JWT access tokens.
- The listing endpoint can be searched and filtered by city, type and status, sorted, and paged through a few at a time (pagination).
- Swagger documentation with bearer auth.
- Mobile listing and detail screens with loading, error, and empty states.
- SQLite is the database in this version. The code talks to the database through repository interfaces (a swap layer between the business code and the database), so Postgres can be added later without changing services, controllers or the API. That swap is real work: a Postgres schema, migrations (database change scripts), and new repository code. It is not a one-line driver change.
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

1. Finish small things fully. A small feature set that works start to finish beats a big one that is half done.
2. The API is a promise. Request shapes, status codes, errors and Swagger have to match.
3. Login by default. Routes are protected unless they clearly opt out by being marked public.
4. Every extra layer needs a reason. If a reviewer asks why it exists, the answer should be short.
5. Make the interface feel trustworthy. Clear order, real content, honest loading and error states, no decoration for its own sake.

## Accessibility & Inclusion

- Text and controls pass WCAG AA contrast (the standard accessibility level for contrast).
- Minimum 44pt touch targets.
- Dynamic type support; layouts must not depend on fixed text heights.
- Status is conveyed by text as well as colour.
- Reduced-motion support; no essential information depends on animation.
- Screen-reader labels for images, icons, and controls.
