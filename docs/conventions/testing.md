# Testing

> **Load when:** adding a test, debugging a failing suite, or adding a jest
> mock (including for a new native-backed package).

TL;DR: Jest 30 + `jest-expo` + React Native Testing Library; `jest-setup.ts`
boots the i18n + theme module side effects; `jest-types.d.ts` makes the Jest
globals type-check; tests colocate next to the source.

## Stack

- **Jest 30** with the `jest-expo` preset (transform, haste config for RN).
- **@testing-library/react-native** for component tests — query by
  role/label/text, avoid `UNSTABLE_` APIs where a stable query exists.
- **react-test-renderer** in devDependencies, pinned **exactly to the React
  version** (`19.3.0`, no `^` or `~`) — RN Testing Library hard-checks that
  its major.minor.patch matches `react`; a patch drift like 19.3.1 fails
  every suite with "Incorrect version of react-test-renderer detected".
  If you bump `react`, bump this in the same commit.

## Setup files

- `jest-setup.ts` — mocks, in order:
  1. `@react-native-async-storage/async-storage` → its official
     `jest/async-storage-mock` (the hybrid storage's Expo Go path uses
     AsyncStorage at module load; without this mock every suite that imports
     `src/lib/storage.tsx` dies with "NativeModule: AsyncStorage is null").
  2. `react-native-worklets` + `react-native-reanimated` → plain-View
     passthrough (Reanimated has no native runtime in Jest).
  3. `expo-localization` → static `en-US` locale.
  4. `react-native-mmkv` → in-memory MMKV-shaped stub (so the native path's
     types check without the C++ binary).
  Also imports the i18n module so the `i18n.init` side effect runs before
  tests, and sets up `global.window`.

  **Rule:** if you add a native-backed package that module-level code touches,
  its jest mock goes in `jest-setup.ts` in the same commit.
- `jest-types.d.ts` — a single
  `/// <reference types="jest" />`. Without it `tsc --noEmit` does not pick
  up the Jest globals (`describe`, `expect`, …) and you get
  "Cannot find name 'describe'" across every test file. Keep it.

## Conventions

- Colocate: `button.tsx` → `button.test.tsx` in the same folder.
- Feature tests: `src/features/<name>/__tests__/` when a test needs to mock
  feature-level seams (api, store).
- Storage in tests: the hybrid `storage` (src/lib/storage.tsx) works in the
  test environment via its AsyncStorage/fallback path — you do not need to
  mock MMKV.
- Network in tests: mock at the TanStack Query boundary (`QueryClient` with
  a test provider), never mock `axios`/fetch globally.

## Running

```bash
bun run test            # watch-off run
bun run test:watch      # watch mode
bun run test:ci         # with coverage
bun run check-all       # lint + type-check + lint:translations + test
```

CI expects `check-all` (or `test:ci`) to be green; `jest-junit` reports feed
the pipeline.

---
Last verified against: `jest@^30.5.2`, `jest-expo@~58.0.16`,
`@testing-library/react-native@^13.3.3`, `react-test-renderer@19.3.0` (exact),
`bun@1.x` — 2026-12-07
