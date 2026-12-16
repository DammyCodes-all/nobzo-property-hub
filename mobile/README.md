# Nobzo Property Hub — Mobile

Expo + React Native client for the property catalogue.

- **Everyone** can browse available properties: search, type filters, pull-to-refresh, infinite scroll, photo gallery detail pages, and loading / error / empty states.
- **Members** (register or log in in the app) browse with an account; their session persists on the device.
- **Admins** additionally get **New property** on the home screen and **Edit / Delete** on every detail page — the full create-read-update-delete flow lives in the app. The server enforces the same admin-only rule (members get 403), so the UI is convenience, not the boundary.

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
