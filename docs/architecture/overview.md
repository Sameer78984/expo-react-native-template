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
| Start | `bun start` / `bun run start:go` | `bun android` / `bun ios` / `bun run start:native` |
| Native compilation | none | yes (C++/Nitro modules compiled in) |
| Storage | in-memory Map + AsyncStorage | MMKV (`react-native-mmkv`) |
| Keyboard | standard `ScrollView` | `KeyboardProvider` + `KeyboardAwareScrollView` |
| Detect | `isExpoGo === true` in `src/lib/runtime.ts` | `isNative === true` (seams read this) |

The decision is made once, at module load, by `src/lib/runtime.ts`, using
**two signals**: `Constants.executionEnvironment` (managed vs. compiled) and a
capability probe — `TurboModuleRegistry.get('NitroModules')` — that confirms the
Nitro C++ modules are actually linked into the running binary (they are in a
dev-client/standalone build, and never in Expo Go). Every hybrid seam reads the
derived `isNative` boolean; a compiled build where the probe fails gets
`storageBackend === 'missing'` and the storage entry point **throws** instead of
silently downgrading. There is no environment variable, no build flag, no
app-code difference between the two modes.

## Why this shape

- **Instant prototyping.** `bun start` works on a fresh machine with no Xcode /
  Android Studio, because nothing native is required on the Expo Go path.
- **No dead code in production.** Native-only packages are physically isolated
  in adapter files (`src/lib/storage/native.ts` is the sole MMKV import) that
  are `require()`d lazily — only when `isNative` is true — so the Expo Go path
  never evaluates `react-native-mmkv` or `react-native-keyboard-controller`.
- **Same tests in both modes.** The storage layer exposes one API
  (`src/lib/storage/index.ts`); the MMKV and AsyncStorage adapters are
  interchangeable behind it, so component tests don't care which one is
  underneath.

## Layer map

```
src/app/            routes (Expo Router) — _layout.tsx mounts providers conditionally
src/features/       feature modules (auth, feed, settings are EXAMPLES)
src/components/ui/  UI kit — button, input, modal, keyboard-aware-scroll-view, …
src/lib/            runtime.ts, storage/ (native + expo-go adapters), api, auth, i18n
src/translations/   i18next resources (en.json, ar.json)
env.ts              Zod-validated env; derives NAME/SCHEME/BUNDLE_ID/PACKAGE from package.json
app.config.ts       Dynamic Expo config (CNG) + environment icon badges
```

Deep dive: [hybrid-runtime.md](hybrid-runtime.md),
[../EXPO_RUNTIME_ARCHITECTURE.md](../EXPO_RUNTIME_ARCHITECTURE.md),
[data-flow.md](data-flow.md), [routing.md](routing.md).

---
Last verified against: `expo@^58.0.0`, `react-native@0.88.1`, `bun@1.x` — 2026-12-08
