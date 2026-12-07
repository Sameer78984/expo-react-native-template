# Architecture Overview

> **Load when:** onboarding to the codebase, a refactor spans more than one
> layer, or you're unsure which sibling doc covers your concern (this doc's
> Layer map points at the right one).

TL;DR: one codebase, two runtime modes — Expo Go (zero native compilation, fast
prototyping) and native dev-client/production (C++/Nitro MMKV,
react-native-keyboard-controller, per-environment icon badges) — selected at
runtime, not at build time.

## The two modes

| | Expo Go | Dev client / production |
|---|---|---|
| Start | `bun start` | `bun android` / `bun ios` / `bun run start:dev` |
| Native compilation | none | yes (C++/Nitro modules compiled in) |
| Storage | in-memory Map + AsyncStorage | MMKV (`react-native-mmkv`) |
| Keyboard | standard `ScrollView` + `onLayout` | `KeyboardProvider` + `KeyboardAwareScrollView` |
| Detect | `isExpoGo === true` in `src/lib/runtime.ts` | `isExpoGo === false` |

The decision is made once, at module load, by `src/lib/runtime.ts`:
`isExpoGo` checks `Constants.executionEnvironment` (Expo Go reports
`ExecutionEnvironment.StoreClient`). Every hybrid seam in the codebase reads that
single boolean. There is no environment variable, no build flag, no app-code
difference between the two modes.

## Why this shape

- **Instant prototyping.** `bun start` works on a fresh machine with no Xcode /
  Android Studio, because nothing native is required on the Expo Go path.
- **No dead code in production.** Native modules are `require()`d lazily — only
  evaluated when `isExpoGo` is false — so the Expo Go path never touches
  `react-native-mmkv` or `react-native-keyboard-controller` at all.
- **Same tests in both modes.** The storage layer exposes one API
  (`SyncStorage` in `src/lib/storage.tsx`); the MMKV and AsyncStorage
  implementations are interchangeable, so component tests don't care which one
  is underneath.

## Layer map

```
src/app/            routes (Expo Router) — _layout.tsx mounts providers conditionally
src/features/       feature modules (auth, feed, settings are EXAMPLES)
src/components/ui/  UI kit — button, input, modal, keyboard-aware-scroll-view, …
src/lib/            runtime.ts, storage.tsx, api, auth, i18n
src/translations/   i18next resources (en.json, ar.json)
env.ts              Zod-validated env; derives NAME/SCHEME/BUNDLE_ID/PACKAGE from package.json
app.config.ts       Dynamic Expo config (CNG) + environment icon badges
```

Deep dive: [hybrid-runtime.md](hybrid-runtime.md), [data-flow.md](data-flow.md),
[routing.md](routing.md).

---
Last verified against: `expo@^58.0.0`, `react-native@0.88.1`, `bun@1.x` — 2026-12-07
