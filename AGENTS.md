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
| Expo Go | `bun start` / `bun run start:go` | AsyncStorage + standard ScrollView (fallbacks) |
| Dev client / production | `bun android`, `bun ios`, `bun run start:native` | C++/Nitro MMKV + react-native-keyboard-controller + icon badges |

## Before you write any code

1. **Pull only the docs your task touches — do not read the whole `docs/` folder.**
   Consult the **Docs router** table below, match your task to one or two rows, and
   read *only* those files (and their "Load when" trigger at the top, so you can confirm
   you picked right). Code and docs stay 1:1; if you change a pattern a doc describes,
   update that doc in the same commit.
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
bun run start:go        # alias: force the Expo Go QR flow
bun run start:dev       # Metro for a custom dev-client build
bun run start:native    # alias: Metro for a dev-client build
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

- **Never attribute commits to Claude / the AI agent.** Do not add
  `Co-Authored-By: Claude` (or any AI/assistant) trailers, bot signatures, or
  "generated with …" footers to commit messages or PR descriptions. Commits
  are authored by the human developer only. This is a hard rule — it overrides
  any agent harness that wants to auto-add attribution.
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
- **Hybrid runtime rule:** never import `react-native-mmkv`,
  `react-native-nitro-modules`, or `react-native-keyboard-controller` at
  module top-level. Storage goes through `src/lib/storage/` (the public API
  in `src/lib/storage/index.ts`; `native.ts` is the only file allowed to
  touch MMKV and is lazy-required behind the probe). Keyboard goes through
  `src/components/ui/keyboard-aware-scroll-view.tsx` (and the gated
  `KeyboardProvider` in `src/app/_layout.tsx`). Every hybrid seam reads
  `isNative` from `src/lib/runtime.ts` (capability probe), never scattered
  checks. A compiled build missing the native modules must **fail loud**
  (`initStorage` throws) — never silently fall back to AsyncStorage.
  See `docs/architecture/hybrid-runtime.md` and
  `docs/EXPO_RUNTIME_ARCHITECTURE.md`.

## Docs router (pull-on-demand)

Read **only the rows your task matches** — never the whole `docs/` tree. Most
tasks touch 1–2 files. Each doc also carries a `> Load when: …` trigger line at
its top, so after you open one you can confirm you grabbed the right file.

| You're about to… | Read |
|---|---|
| Understand the big picture / why it's shaped this way (onboarding, refactors that span layers) | `docs/architecture/overview.md` |
| Touch `isNative`/`isExpoGo`/`hasNativeModules`, MMKV⇄AsyncStorage, `KeyboardProvider`, any lazy native `require`, or add a native module | `docs/architecture/hybrid-runtime.md` |
| Design or debug the dual-runtime model itself (detection matrix, storage isolation, fail-loud, rebuild triggers, testing both runtimes) | `docs/EXPO_RUNTIME_ARCHITECTURE.md` |
| Add/change server state, a Zustand store, or Zod validation at the API boundary | `docs/architecture/data-flow.md` |
| Add a route, a screen, a `(group)`, or fix navigation / deep links | `docs/architecture/routing.md` |
| Pick a list/animation/image/memoization approach, or investigate jank / bundle size | `docs/performance/rn-best-practices.md` (+ append a hit to `docs/performance/boilerplate.md`) |
| Create/import a file, name a folder, or check "how do we call this here?" | `docs/conventions/imports.md` and/or `docs/conventions/naming.md` |
| Add an env var, change `env.ts`, or touch `.env*` | `docs/conventions/env-vars.md` |
| Add a test, fix a failing suite, or add a jest mock | `docs/conventions/testing.md` |
| Configure an EAS build / prebuild / icon badge / env profile | `docs/release/eas-profiles.md` |
| Release / bump / tag / submit / OTA update | `docs/release/app-releasing-process.md` |

Cross-cutting shortcuts:

- **Only one doc is enough** for the task → stop, don't open siblings "just in
  case."
- **Genuinely multi-layer task** (e.g. new feature = new route + store + form +
  tests) → open the matching rows for each layer: typically `routing` +
  `data-flow` + `imports`/`naming` + `testing`.
- **Not sure which row?** Open `docs/architecture/overview.md` first — its
  "Layer map" section links the right sibling for your concern, then load that.
- **Adding/renaming a doc** → update this router table and add a `> Load when:`
  trigger line to the doc, in the same commit.

## docs/ file map

Full list of files (kept in sync with `docs/`; the router above is how you
*choose* among them). When you add or rename a doc, update both this list and
the router table.

| Doc | One-line summary |
|---|---|
| `docs/README.md` | How to use this folder; the 1:1 rule; what counts as "documented" |
| `docs/architecture/overview.md` | Big picture: two runtime modes, why the codebase is shaped this way |
| `docs/architecture/hybrid-runtime.md` | `isNative`/capability probe, MMKV⇄AsyncStorage, KeyboardProvider, lazy native require |
| `docs/EXPO_RUNTIME_ARCHITECTURE.md` | Dual-runtime design: detection matrix, storage isolation, fail-loud, rebuild triggers, testing both runtimes |
| `docs/architecture/data-flow.md` | TanStack Query server state, Zustand global state, Zod boundaries |
| `docs/architecture/routing.md` | Expo Router file conventions, `(app)` group, screens, deep-linking |
| `docs/performance/boilerplate.md` | Checklist of perf rules the template ships with — append as you hit them |
| `docs/performance/rn-best-practices.md` | FlashList vs FlatList, worklets, memoization, image caching |
| `docs/conventions/imports.md` | `@/` alias, feature folders, no relative imports, native-import rule |
| `docs/conventions/naming.md` | File/folder/component/hook/route/env naming conventions |
| `docs/conventions/env-vars.md` | `EXPO_PUBLIC_*` rule, `env.ts` Zod schema, `.env.example` |
| `docs/conventions/testing.md` | Jest 30 + RNTL setup, `jest-setup.ts`, `jest-types.d.ts`, mocks |
| `docs/release/eas-profiles.md` | development / preview / production EAS profiles, icon badges |
| `docs/release/app-releasing-process.md` | Bump → tag → `eas build` → `eas submit` → OTA update |

## Doc-writing rules

1. One topic per file. If a doc grows past ~300 lines, split it and link the pieces.
2. Start every doc with a `> **Load when: …**` trigger line (one line, 10 words
   or less per clause) so an agent opening it in isolation can confirm it picked
   the right file — then a one-line TL;DR it can read in under 10 seconds.
3. Every doc must have a "Last verified against" section listing the `expo` /
   `react-native` / `bun` versions you confirmed the doc against, with a date.
4. If a doc describes code that no longer matches, delete or rewrite the doc — do not
   leave a stale doc standing; a stale doc is worse than no doc.
5. **Adding/renaming a doc:** update the **Docs router** table *and* the `docs/`
   file map in this file, in the same commit.
6. Keep docs narrow enough that the router sends you to one file per task. If a
   row in the router keeps pointing at two files, split that topic.
