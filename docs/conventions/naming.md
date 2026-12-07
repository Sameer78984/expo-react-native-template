# Naming

> **Load when:** naming a new file, folder, component, hook, route, env var,
> or storage key — or when lint complains about a name.

TL;DR: kebab-case files, PascalCase components, `use`-prefixed hooks,
feature folders named after the domain noun, env vars `EXPO_PUBLIC_*`.

| Thing | Convention | Example |
|---|---|---|
| File | kebab-case | `login-form.tsx`, `use-auth-store.tsx` |
| Component (export) | PascalCase | `LoginForm`, `KeyboardAwareScrollView` |
| Hook | `use` + PascalCase | `useAuthStore`, `useSelectedLanguage` |
| Feature folder | singular domain noun | `auth/`, `feed/`, `settings/`, `onboarding/` |
| Store | `use-<domain>-store.tsx` | `use-auth-store.tsx` |
| API module | `api.ts` in the feature | `src/features/feed/api.ts` |
| Route file | kebab-case, matches route name | `(app)/home.tsx`, `login.tsx` |
| Env var | `EXPO_PUBLIC_` + SCREAMING_SNAKE | `EXPO_PUBLIC_API_URL` |
| Storage key | short lowercase word | `'local'`, `'theme'`, `'auth'` |
| Test file | `<source>.test.tsx` colocated | `button.test.tsx` next to `button.tsx` |

## Why these

- ESLint (`@antfu/eslint-config` + unicorn) enforces kebab-case file names and
  `use`-prefixed hooks — don't fight the linter, follow the table.
- Feature folders use the domain noun, not a verb: `auth` not
  `login-screen` — the folder owns all auth screens, forms, and hooks.
- `EXPO_PUBLIC_` is the only prefix the Expo runtime exposes to the app
  (`process.env` is not available on RN); anything else is build-time only.
  Details: [env-vars.md](env-vars.md).

---
Last verified against: `eslint@^9.39.2`, `react-native@0.88.1`, `bun@1.x` —
2026-12-07
