# Env Vars

> **Load when:** adding or renaming an `EXPO_PUBLIC_*` var, editing `env.ts`,
> or touching any `.env*` file.

TL;DR: `EXPO_PUBLIC_*` for anything the app reads; `env.ts` is a Zod schema
that crashes the app on missing required vars in strict mode; `.env.example`
is the template — never commit real secrets.

## The rule

Only vars prefixed **`EXPO_PUBLIC_`** are inlined into the JS bundle by Expo.
On native (iOS/Android) there is no `process.env` at runtime — the values are
text-replaced at build time. So:

- App-accessible → `EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_APP_ENV`, …
- Build-time only (EAS, config plugins) → plain `API_SECRET` etc., read in
  `app.config.ts` / `.env` files, never imported from app code.

## `env.ts`

Zod-validated env module. It:

1. Reads `process.env` (inlined `EXPO_PUBLIC_*` vars + build-time vars when
   bundled).
2. Validates against the schema; in strict mode
   (`STRICT_ENV_VALIDATION=1`, set by `prebuild:*` scripts) a failure is a
   hard crash.
3. **Derives** `NAME`, `SCHEME`, `BUNDLE_ID`, `PACKAGE` from the `name` field
   in `package.json` — so renaming the package in `package.json` rebrands the
   app's bundle IDs everywhere without hunting through config.

Import from `@/lib/env` (or wherever it re-exports), not from `process.env`
directly — the schema is the only safe shape.

## `.env.example`

The committed template with clean placeholders and short comments. Every new
env var gets a line here in the same commit that introduces it. Never commit
`.env*` except `.env.example` (`.gitignore` handles this).

## Per-environment

`EXPO_PUBLIC_APP_ENV` drives: EAS profile selection, icon badge
(`app.config.ts`), and base-URL choice. Values: `development` | `preview` |
`production`. Scripts like `bun run start:preview` set it via `cross-env`.
Details on the EAS side: [../release/eas-profiles.md](../release/eas-profiles.md).

---
Last verified against: `zod@^4.3.5`, `expo@^58.0.0`, `bun@1.x` — 2026-12-07
