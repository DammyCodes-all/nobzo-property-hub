# Nobzo Property Hub — Mobile

Expo + React Native client. Read-only in v1: browse available properties and
read their details. Listing management happens in the backend (Swagger).

## Status

Phase 6 complete — listing and detail screens with loading, error, and empty
states, on the Phase 5 foundation (routing, Keystone tokens/fonts, typed API
client, TanStack Query, UI primitives). Screens were verified against the
agreed API shape using a temporary stand-in server with sample homes; the
real backend lands with Phases 1–4.

## Run

```bash
pnpm install
cp .env.example .env   # adjust EXPO_PUBLIC_API_URL for your device (see below)
pnpm start             # then press i (iOS), a (Android), w (web), or scan the QR code with Expo Go
```

The API base URL comes from `EXPO_PUBLIC_API_URL`:

| Environment | Value |
|---|---|
| iOS simulator | `http://localhost:3000/api/v1` |
| Android emulator | `http://10.0.2.2:3000/api/v1` |
| Physical device (Expo Go, same Wi-Fi) | `http://<your-lan-ip>:3000/api/v1` |

## Structure

```text
src/
├── app/          Expo Router routes (src/app/_layout.tsx is the root)
│   ├── index.tsx
│   └── properties/[id].tsx
├── components/   Keystone primitives: Button, Chip, Badge, SearchField, Screen
├── lib/          api.ts (typed client + ApiError), format.ts, queryClient.ts
└── theme/        tokens.ts (dark palette) + typography.ts (Gloock/Archivo)
```

Design tokens mirror `docs/design-system.md`. API types mirror `docs/api.md`.
