# Hybrid Runtime

> **Load when:** touching `isExpoGo`, the MMKV⇄AsyncStorage seam, the
> `KeyboardProvider` / `KeyboardAwareScrollView` fallback, a lazy native
> `require`, or adding any new native module.

TL;DR: `isExpoGo` from `src/lib/runtime.ts` is the single runtime switch. MMKV and
react-native-keyboard-controller are lazy-required only when it is false, so the Expo
Go path never evaluates native modules.

## The switch

`src/lib/runtime.ts` exports `isExpoGo` (a module-level boolean derived from
`Constants.executionEnvironment`). It is computed once at module load. All hybrid
seams in the codebase read this one value — there is no per-call branching and no
env var.

## Storage — `src/lib/storage.tsx`

- Exposes a `SyncStorage` API: `storage.set(key, value)`, `storage.getString(key)`,
  plus typed helpers. `react-native-mmkv` is typed behind an `MMKV` interface so the
  two backends are interchangeable.
- **Native mode** (`isExpoGo === false`): backed by `react-native-mmkv`
  (C++/Nitro, synchronous, encrypted at rest).
- **Expo Go mode**: backed by an in-memory `Map` + `AsyncStorage` persistence
  (no native module needed, so it runs in the Expo Go 58 binary).
- The `useMMKV*` hook compatibility layer (e.g. `useMMKVString`) reads through
  `storage`, not MMKV directly — this is what lets `src/lib/i18n/utils.tsx` and
  `src/lib/hooks/use-selected-theme.tsx` work in both modes.
- **Rule:** never import `react-native-mmkv` or AsyncStorage at application
  module top-level. Go through `src/lib/storage.tsx` only.

## Keyboard — `src/app/_layout.tsx` + `keyboard-aware-scroll-view.tsx`

- `_layout.tsx` mounts `KeyboardProvider` (from
  `react-native-keyboard-controller`) only in native mode; in Expo Go it renders
  the same provider tree without it (`React.Fragment` in place of
  `KeyboardProvider`).
- The native module is lazy-required at the bottom of `_layout.tsx`:
  `const KeyboardProvider = isExpoGo ? React.Fragment :
  require('react-native-keyboard-controller').KeyboardProvider;` — the top-level
  import is never resolved in Expo Go.
- `src/components/ui/keyboard-aware-scroll-view.tsx` — `KeyboardAwareScrollView`:
  renders `react-native`'s `ScrollView` in Expo Go; lazy-requires the native
  `KeyboardAwareScrollView` in native mode.

## i18n — `src/lib/i18n/utils.tsx`

Uses `React.useState` + `storage` (not `useMMKVString`) for the persisted
language selection, with `getLocales()[0]?.languageTag` as the fallback. The
`LOCAL` storage key (`'local'`) is the persisted language. RTL is forced via
`I18nManager.forceRTL`.

## Theme — `src/lib/hooks/use-selected-theme.tsx`

Same pattern as i18n: `loadSelectedTheme()` runs at module load (called from
`_layout.tsx`), `useSelectedTheme` reads via `storage`.

## Icon badges

`app.config.ts` sets a per-environment icon badge (dev/preview/prod) via the
`app-icon-badge` config plugin. This is a **build-time** concern (baked into the
native binary at prebuild time), unlike the runtime seams above — the badge
follows `EXPO_PUBLIC_APP_ENV` at `expo prebuild` / `eas build` time.

## Expo Go version note

Expo Go 58 bundles a fixed set of native modules. Any module not in that set
(e.g. MMKV, keyboard-controller, `react-native-restart`) **will not load inside
Expo Go** — that is the entire point of the fallback paths. `react-native-restart`
is excluded from `expo.doctor.reactNativeDirectoryCheck` in `package.json` for
this reason.

### Worklets must stay on 0.13.x in the JS bundle

This is the one that's easy to break with a casual `bun upgrade`:

- Expo Go 58 ships the **native** `react-native-worklets` binary frozen at
  `0.13.0`. It cannot be recompiled for Expo Go.
- `react-native-reanimated@4.7.1` declares `react-native-worklets@0.13.x` as a
  dependency — so the SDK-matched native version is the 0.13 line.
- The **JS** `react-native-worklets` runs a `checkCppVersion()` guard at module
  load that compares its `jsVersion` against the native `_WORKLETS_VERSION_CPP`
  and **throws on a major/minor mismatch**. The guard compares major.minor and
  skips the patch, so JS `0.13.2` matches native `0.13.0`, but JS `0.14.x`
  does **not** and throws.
- The crash is module-level (fired through
  `react-native-gesture-handler` → `@gorhom/bottom-sheet`, both imported by
  `src/app/_layout.tsx`), so it kills the whole app in Expo Go and cascades into
  `expo-router` "missing the required default export" warnings and a
  `Cannot read property 'ErrorBoundary' of undefined` error. The route warnings
  are a *symptom*, not the cause.

**Rule:** keep the top-level `react-native-worklets` pin on `0.13.x` (currently
`0.13.2`). Do **not** let a bulk upgrade float it to `0.14+` while you're on
SDK 58 / reanimated 4.7.x — it will re-break Expo Go. It is deliberately listed
in `expo.install.exclude` so `bunx expo install` won't auto-bump it against the
SDK. When you do bump the SDK and `react-native-reanimated`, re-check the
`react-native-worklets` version reanimated declares and move the pin with it.

---
Last verified against: `expo@^58.0.0`, `react-native@0.88.1`,
`react-native-worklets@0.13.2` (JS) vs Expo Go native `0.13.0`, `bun@1.x` —
2026-12-07
