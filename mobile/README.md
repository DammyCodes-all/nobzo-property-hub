# Nobzo Property Hub — Mobile

Expo and React Native app for browsing the property catalogue.

Anyone can browse the available listings. Search, type filters, pull-to-refresh, infinite scroll and the photo gallery on detail pages all work without an account. The loading, error and empty states are handled too.

Signing in adds an account screen, and the session stays on the device. Admins get more: **New property** on the home screen, and **Edit** and **Delete** on detail pages. That covers the full create, read, update and delete flow inside the app. The server checks the same rule, so a member still gets a 403 if they try to write. Hiding the buttons is not what keeps members out.

## Run

```bash
pnpm install
cp .env.example .env   # set EXPO_PUBLIC_API_URL for your device (below), then restart Metro
pnpm start             # QR code for Expo Go, or press i (iOS) / a (Android) / w (web)
pnpm lint              # code-style check
pnpm typecheck         # TypeScript check
```

The backend must be running (`cd ../backend && pnpm db:seed && pnpm start:dev`).
The API base URL comes from `EXPO_PUBLIC_API_URL`:

| Environment | Value |
|---|---|
| iOS simulator | `http://localhost:3000/api/v1` |
| Android emulator | `http://10.0.2.2:3000/api/v1` |
| Physical device (Expo Go, same Wi-Fi) | `http://<your-lan-ip>:3000/api/v1` |

Demo accounts (seeded): admin `admin@nobzo.test` / `Admin123!`, member `user@nobzo.test` / `User123!`.

## Structure

```text
src/
├── app/          Expo Router routes (src/app/_layout.tsx is the root)
│   ├── index.tsx                  # listing (search, filters, admin New button)
│   ├── properties/[id].tsx        # detail (+ Edit/Delete for admins)
│   ├── properties/new.tsx         # create form (admin only)
│   ├── properties/edit.tsx        # edit form (admin only)
│   ├── login.tsx                  # login; becomes "Your account" when signed in
│   └── register.tsx               # create a member account
├── components/   Keystone primitives: Button, Chip, Badge, TextField, SearchField,
│                 PropertyCard, SpecRail, PropertyForm, AdminGate, state panels
├── hooks/        useProperties (infinite list + detail queries)
├── lib/          api.ts (typed client incl. auth + writes), auth.tsx (session),
│                 format.ts (price, plots/acres vs m²), queryClient.ts
└── theme/        tokens.ts (dark palette) + typography.ts (Gloock/Archivo)
```

Sessions: the access token is kept in memory for API calls and persisted with
`expo-secure-store` on phones (web build: `localStorage`, demo only). Tokens
last 1 hour; signing out clears the stored session.

Design tokens mirror `docs/design-system.md`. API types mirror `docs/api.md`.
