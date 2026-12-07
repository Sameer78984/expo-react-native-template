# AGENTS.md

Instructions for AI coding agents (Claude, Cursor, Copilot, Codex, Aider, and any other
agent that reads this file). This file is the canonical hand-off document: if a future
agent picks up this repo cold, everything it needs to work safely and effectively lives
here and in `docs/`.

## What this project is

A Bun-powered, rebranded **Expo SDK 58 / React Native 0.88** starter template by
[Sameer Amjad](https://github.com/Sameer78984/expo-react-native-template). It supports
two runtime modes from a single codebase:

| Mode | Command | Native modules active |
|---|---|---|
| Expo Go | `bun start` | AsyncStorage + standard ScrollView (fallbacks) |
| Dev client / production | `bun android`, `bun ios`, `bun run start:dev` | C++/Nitro MMKV + react-native-keyboard-controller + icon badges |

## Before you write any code

1. **Read `docs/`** — architecture, performance, and conventions live there. Code and
   docs must stay 1:1; if you change a pattern the docs describe, update the doc in the
   same commit.
2. **Check the Package Manager Log** (below) for the current decision. If it is empty,
   **ask the user** which manager to use — `bun`, `npm`, or `pnpm` — then log the
   answer and the date, and use that manager for the rest of your session.
3. Expo ships breaking changes every SDK release. Do **not** trust your training data.
   Read the major version of `expo` in `package.json`, then fetch the matching versioned
   docs: `https://docs.expo.dev/versions/v<major>.0.0/`. For anything else, fetch
   `https://docs.expo.dev/llms.txt` — an index of all Expo docs with corrections to
   common LLM misconceptions. Follow its links; never answer from memory.

## Package Manager Log

Decision rule: the repo default is **Bun** (`bun.lock` is checked in and every
`package.json` script is Bun-shaped), but the decision is never assumed. On the
first package-manager operation of a session, check the table below:

- **Empty table** → ask the user which manager to use — `bun`, `npm`, or
  `pnpm` — then record the answer in the table (date, manager, note) and use
  it for the rest of the session.
- **Table has entries** → use the most recent entry unless the user says
  otherwise; a new explicit choice gets a new row.

This table is intentionally empty in the template — scaffolded apps start
with no decision logged, so their first agent asks the first user.

| Date | Manager | Reason / note |
|---|---|---|
| _(empty — ask the user on first use)_ | | |

## Commands

- Use `bunx` instead of `npx` when the Package Manager Log says `bun` (default).
- **Always** install packages with `expo install` (via the logged manager's runner)
  instead of `bun add` / `npm i` / `pnpm add` — it resolves SDK-compatible versions.

```bash
bun start               # Expo Go mode (fast prototyping)
bun run start:dev       # Metro for a custom dev-client build
bun android | bun ios   # Compile & run native dev build
bun run lint            # ESLint
bun run type-check      # tsc --noEmit
bun run test            # Jest
bun run check-all       # lint + type-check + lint:translations + test (run before declaring done)
bunx expo-doctor@latest # diagnose dependency and config issues
bunx expo install <pkg> # install a package (SDK-compatible version)
bunx expo install --fix # fix incompatible package versions
bun run build:production:ios # EAS production build
```

Run `bun run check-all` (or its logged-manager equivalent) before declaring any task
done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there
  is a screen; `_layout.tsx` files define navigators. Keep non-route code (components,
  hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and
to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required.
Run EAS CLI as `bunx eas-cli <command>` in Bun projects; substitute the logged-manager
runner for the equivalent in the other managers.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous
  Native Generation). Never create or edit them by hand — configure native behavior in
  `app.config.ts` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native
  code, the app needs a development build: `bun android | bun ios` locally, or
  `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available
  skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
- **Docs and code stay 1:1.** Any new pattern, new feature folder, new env var, new
  EAS profile, or any change to a pattern this file (or `docs/`) describes gets a
  matching doc update in the same commit. If the doc can't be updated because it
  doesn't exist yet, create the stub under `docs/` and fill it in.
- **Hybrid runtime rule:** never import `react-native-mmkv` or
  `react-native-keyboard-controller` directly at module top-level; always go through
  `src/lib/storage.tsx` and `src/lib/runtime.ts` (`isExpoGo`) so the Expo Go path stays
  free of native module evaluation. See `docs/architecture/hybrid-runtime.md`.

## docs/ index (1:1 with code)

Keep this list in sync with the `docs/` directory. When you add or rename a doc,
update the table.

| Doc | What it covers |
|---|---|
| [docs/README.md](docs/README.md) | How to use this folder; the 1:1 rule; what counts as "documented" |
| [docs/architecture/overview.md](docs/architecture/overview.md) | Big-picture: two runtime modes, why the codebase is shaped this way |
| [docs/architecture/hybrid-runtime.md](docs/architecture/hybrid-runtime.md) | `isExpoGo` detection, MMKV⇄AsyncStorage, KeyboardProvider, lazy native require |
| [docs/architecture/data-flow.md](docs/architecture/data-flow.md) | TanStack Query server state, Zustand global state, where each belongs |
| [docs/architecture/routing.md](docs/architecture/routing.md) | Expo Router file conventions, (app) group, screens, deep-linking |
| [docs/performance/boilerplate.md](docs/performance/boilerplate.md) | List of performance rules the template ships with — fill in as you hit them |
| [docs/performance/rn-best-practices.md](docs/performance/rn-best-practices.md) | FlashList vs FlatList, worklets, memoization, image caching |
| [docs/conventions/imports.md](docs/conventions/imports.md) | `@/` alias, feature-based structure, no relative imports |
| [docs/conventions/naming.md](docs/conventions/naming.md) | File, folder, component, hook, and route naming conventions |
| [docs/conventions/env-vars.md](docs/conventions/env-vars.md) | `EXPO_PUBLIC_*` prefix rule, `env.ts` Zod schema, `.env.example` |
| [docs/conventions/testing.md](docs/conventions/testing.md) | Jest 30 + RNTL setup, `jest-setup.ts`, `jest-types.d.ts`, test colocate rule |
| [docs/release/eas-profiles.md](docs/release/eas-profiles.md) | development / preview / production EAS profiles and when to use each |
| [docs/release/app-releasing-process.md](docs/release/app-releasing-process.md) | Bump → tag → `eas build` → `eas submit` → OTA update, step by step |

## Doc-writing rules

1. One topic per file. If a doc grows past ~300 lines, split it and link the pieces.
2. Start every doc with a one-line "TL;DR" a future agent can read in under 10 seconds.
3. Every doc must have a "Last verified against" section listing the `expo` /
   `react-native` / `bun` versions you confirmed the doc against, with a date.
4. If a doc describes code that no longer matches, delete or rewrite the doc — do not
   leave a stale doc standing; a stale doc is worse than no doc.
5. Update the "docs/ index" table in this file in the same commit that adds or renames
   a doc.
