# Data Flow

> **Load when:** adding or changing server state (TanStack Query), a Zustand
> store, or the Zod validation boundary at the API layer.

TL;DR: server state → TanStack Query (`react-query-kit`), client global state →
Zustand, validated request/response → Zod. Never mix them: if a value comes from
the network, it's Query; if it's set by a user action, it's Zustand.

## TanStack Query — server state

- Wrapped by `APIProvider` (`src/lib/api`) which mounts `QueryClientProvider`.
  `QueryClientProvider` comes from `react-query-kit` (not raw
  `@tanstack/react-query`) so devtools and dev-only features are gated behind the
  dev plugin.
- Feature modules own their query keys and hooks: see
  `src/features/feed/api.ts` for the canonical pattern — one `api` object per
  feature, keys namespaced by feature.
- Mutations that change shared state (e.g. auth token) update the auth store in
  `onSuccess` so the two layers stay consistent.

## Zustand — client global state

- Auth store: `src/features/auth/use-auth-store.tsx`. `hydrateAuth()` (called in
  `src/app/_layout.tsx` at module load) rehydrates persisted state from hybrid
  storage before the first render.
- Stores are created with `create<Store>()(...)` (curried) for TypeScript
  friendliness.

## Zod — the type boundary

- `env.ts` validates `process.env` at import time (Zod schema, `EXPO_PUBLIC_*`
  vars only). If validation fails in strict mode the app crashes immediately —
  that is intentional.
- Every API response is parsed with a Zod schema inside the feature's `api.ts`
  before it reaches React. The inferred `z.infer` type is the only shape
  components may rely on.

## Forms

TanStack Form + Zod via `@tanstack/zod-form-adapter` — see
`src/features/auth/components/login-form.tsx`. Not react-hook-form; keep it
that way.

---
Last verified against: `@tanstack/react-query@^5.90.19`, `zustand@^5.0.10`,
`zod@^4.3.5`, `bun@1.x` — 2026-12-07
