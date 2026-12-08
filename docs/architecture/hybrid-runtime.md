# Hybrid Runtime

> **Load when:** touching `isNative`/`isExpoGo`/`hasNativeModules`, the
> MMKV⇄AsyncStorage seam, `KeyboardProvider` / `KeyboardAwareScrollView`
> fallbacks, a lazy native `require`, or adding any new native module.

TL;DR: `src/lib/runtime.ts` is the single runtime switch. Every hybrid seam
reads `isNative` (a **capability probe** for the Nitro TurboModule, not just
`executionEnvironment`), and native packages are physically isolated in
adapter files that are lazy-required only when the probe passes — so Expo Go
never evaluates them.

## The switch — two signals, not one

`src/lib/runtime.ts` computes one classification at module load:

1. **`Constants.executionEnvironment`** (the coarse switch):
   - `storeClient` → managed context: **Expo Go *or* a dev client**
   - `standalone` / `bare` → compiled app
2. **The capability probe** (the fine switch):
   `TurboModuleRegistry.get('NitroModules') != null` — non-enforcing, so a
   missing module yields `null` instead of throwing; short-circuits to
   `false` in web/test.

`executionEnvironment` alone cannot separate Expo Go from a dev client (both
are `storeClient`), and a broken compiled build could masquerade as anything
— so the probe is authoritative. The deprecated `appOwnership` field is not
used.

Derived exports every seam reads:

- `isNative` — **the switch**: native modules actually available in this
  binary.
- `isExpoGo` — `storeClient && !isNative` (genuinely inside Expo Go).
- `isStoreClient` — managed context (Expo Go **or** dev client).
- `classifyRuntime(signals)` — pure function over
  `{ executionEnvironment, nitroModulePresent, isWeb, isTest }`; unit-tested
  for the full matrix in `src/lib/runtime.test.ts`, including the
  broken-standalone `storageBackend === 'missing'` case.
- `resolveStorageBackend()` → `'native' | 'fallback' | 'missing'`.

Full matrix + rationale:
[`docs/EXPO_RUNTIME_ARCHITECTURE.md`](../EXPO_RUNTIME_ARCHITECTURE.md).

## Storage — `src/lib/storage/`

- `src/lib/storage/index.ts` — the public API: `storage`, `getItem`,
  `setItem`, `removeItem`, `storageKind`, `isNativeStorage`,
  `getActiveStorageBackend()`, plus `initStorage(backend)` for tests. The
  adapter is chosen **once at module load** from `resolveStorageBackend()`.
- `native.ts` — the **only file that imports `react-native-mmkv`**
  (C++/Nitro, synchronous, encrypted at rest). It lazy-`require()`s MMKV
  inside `getNativeStorage()`, idempotent, **no Promise wrappers** — MMKV
  stays synchronous end-to-end.
- `expo-go.ts` — in-memory `Map` + `AsyncStorage` mirror (hydration on boot
  with pending-write replay), exposing the same synchronous surface. Used in
  Expo Go, web, and Jest. Must never import MMKV/Nitro.
- **Fail-loud:** a compiled build where the probe fails gets
  `storageBackend === 'missing'` and `initStorage` **throws** with rebuild
  instructions. Production never silently downgrades to AsyncStorage.
- **Rule:** application code imports `@/lib/storage` only — never
  `react-native-mmkv`, never `AsyncStorage` directly.

## Keyboard — `src/app/_layout.tsx` + `keyboard-aware-scroll-view.tsx`

- `_layout.tsx` mounts `KeyboardProvider` (from
  `react-native-keyboard-controller`) only when `isNative`; otherwise the
  same tree renders with `React.Fragment` in its place. The module is
  lazy-required at the bottom:
  `const KeyboardProvider = isNative ? require('react-native-keyboard-controller').KeyboardProvider : React.Fragment;`
  — the top-level import is never resolved in Expo Go.
  (Import-time is safe even without the gate — KCC uses a soft
  `TurboModuleRegistry.get` — but usage must still be gated, since the
  module simply isn't there in Expo Go.)
- `src/components/ui/keyboard-aware-scroll-view.tsx` —
  `KeyboardAwareScrollView`: renders `react-native`'s `ScrollView` unless
  `isNative`, then lazy-requires the native component.
- `modal-keyboard-aware-scroll-view.tsx` — same pattern; zero importers for
  now, kept isolated so its native `require` can't fire in Expo Go.

## i18n — `src/lib/i18n/utils.tsx`

Uses `React.useState` + `storage` for the persisted language selection, with
`getLocales()[0]?.languageTag` as the fallback. The `LOCAL` storage key
(`'local'`) is the persisted language. RTL is forced via
`I18nManager.forceRTL`.

## Theme — `src/lib/hooks/use-selected-theme.tsx`

Same pattern as i18n: `loadSelectedTheme()` runs at module load (called from
`_layout.tsx`), `useSelectedTheme` reads via `storage`.

## useIsFirstTime — `src/lib/hooks/use-is-first-time.tsx`

Built on `useSyncExternalStore` over
`storage.addOnValueChangedListener` (works identically on the MMKV and
fallback adapters) — no `useMMKVBoolean` import, so it runs everywhere.

## Icon badges

`app.config.ts` sets a per-environment icon badge (dev/preview/prod) via the
`app-icon-badge` config plugin. This is a **build-time** concern (baked into
the native binary at prebuild time), unlike the runtime seams above — the
badge follows `EXPO_PUBLIC_APP_ENV` at `expo prebuild` / `eas build` time.

## Expo Go version note

Expo Go 58 bundles a fixed set of native modules. Any module not in that set
(e.g. MMKV, keyboard-controller, `react-native-restart`) **will not load
inside Expo Go** — that is the entire point of the fallback paths.
`react-native-restart` is excluded from
`expo.doctor.reactNativeDirectoryCheck` in `package.json` for this reason.

### Worklets must stay on 0.13.x in the JS bundle

This is the one that's easy to break with a casual `bun upgrade`:

- Expo Go 58 ships the **native** `react-native-worklets` binary frozen at
  `0.13.0`. It cannot be recompiled for Expo Go.
- `react-native-reanimated@4.7.1` declares `react-native-worklets@0.13.x` as a
  dependency — so the SDK-matched native version is the 0.13 line.
- The **JS** `react-native-worklets` runs a `checkCppVersion()` guard at
  module load that compares its `jsVersion` against the native
  `_WORKLETS_VERSION_CPP` and **throws on a major/minor mismatch**. The guard
  compares major.minor and skips the patch, so JS `0.13.2` matches native
  `0.13.0`, but JS `0.14.x` does **not** and throws.
- The crash is module-level (fired through
  `react-native-gesture-handler` → `@gorhom/bottom-sheet`, both imported by
  `src/app/_layout.tsx`), so it kills the whole app in Expo Go and cascades
  into `expo-router` "missing the required default export" warnings and a
  `Cannot read property 'ErrorBoundary' of undefined` error. The route
  warnings are a *symptom*, not the cause.

**Rule:** keep the top-level `react-native-worklets` pin on `0.13.x`
(currently `0.13.2`). Do **not** let a bulk upgrade float it to `0.14+`
while you're on SDK 58 / reanimated 4.7.x — it will re-break Expo Go. It is
deliberately listed in `expo.install.exclude` so `bunx expo install` won't
auto-bump it against the SDK. When you do bump the SDK and
`react-native-reanimated`, re-check the `react-native-worklets` version
reanimated declares and move the pin with it.

---
Last verified against: `expo@^58.0.0`, `react-native@0.88.1`,
`react-native-mmkv@^4.3.2`, `react-native-keyboard-controller@^1.22.7`,
`react-native-worklets@0.13.2` (JS) vs Expo Go native `0.13.0`, `bun@1.x` —
2026-12-08
