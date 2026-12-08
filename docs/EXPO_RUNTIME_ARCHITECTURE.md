# Expo Runtime Architecture (Dual-Runtime)

> **Load when:** touching `src/lib/runtime.ts`, `src/lib/storage/`, the keyboard
> seams, adding a native module, debugging an Expo Go vs. dev-client crash, or
> choosing between `start:go` and `start:native`.

TL;DR: one codebase, two runtimes — **Expo Go** (zero native compile, fallback
storage) and the **native dev client / production** (C++/Nitro MMKV +
keyboard-controller + worklets). A single capability probe in
`src/lib/runtime.ts` decides which path runs, and native-only packages are
physically isolated in adapter files so Expo Go never evaluates them.

## 1. Why two different engines

The template must stay **instantly runnable in Expo Go** (`bun run start:go`,
QR scan, no Xcode / Android Studio) while the shipped app runs a fully
**compiled native binary** with C++/Nitro performance. The two engines are
fundamentally different:

| | Expo Go | Native dev client / preview / production |
|---|---|---|
| Native modules | The **fixed set bundled in the Expo Go 58 binary** — anything not in that set cannot load | Whatever is linked into the app's own binary (C++ / Nitro / JSI modules included) |
| Storage | `AsyncStorage` (in-memory Map mirror) | **MMKV** (C++/Nitro, synchronous, encrypted at rest) |
| Keyboard | Plain `ScrollView` | `react-native-keyboard-controller` |
| Compile time | None | `bun android` / `bun ios` / `eas build` |

Expo Go is a fixed native binary that Metro just feeds JS into — the app
cannot add native modules to it. A dev-client / standalone build compiles the
native pods/gradle projects, so Nitro C++ modules exist. The app code is
identical in both; only the binary behind it differs. **Expo Go must never
dictate production architecture** — the fallback path exists for convenience
and fast prototyping; the native path is the real target and is never degraded
to please Expo Go.

## 2. How detection works — `src/lib/runtime.ts`

Detection is a **single typed utility** (`classifyRuntime` + the live
constants it derives). There are no scattered per-call checks and no env vars.

`Constants.executionEnvironment` alone is *not* enough:

- Expo Go → `storeClient`
- dev client (expo-dev-client build) → `storeClient` **too**
- standalone (EAS/production) → `standalone`
- bare RN → `bare`

So the enum can separate *managed* from *compiled*, but it cannot separate
Expo Go from a dev client. The reliable second signal is a **capability
probe**:

```ts
TurboModuleRegistry.get('NitroModules') != null
```

`react-native-nitro-modules` registers its TurboModule under the name
`NitroModules`. It exists in any compiled build that links the Nitro packages,
and is absent from the Expo Go binary. The probe uses the **non-enforcing**
`get` (never `getEnforcing`) so a missing module yields `null` instead of
throwing, and it is wrapped in try/catch as a belt-and-suspenders guard.

The deprecated `Constants.appOwnership` field is **not** used — the
probe + `executionEnvironment` pair is the documented, stable API.

`classifyRuntime(signals)` is a pure function over
`{ executionEnvironment, nitroModulePresent, isWeb, isTest }` and returns:

- `isStoreClient` — managed context (Expo Go **or** dev client)
- `hasNativeModules` — capability probe result (short-circuits to `false` in web/test)
- `isExpoGo` — `isStoreClient && !hasNativeModules`
- `isNative` — `hasNativeModules` — **the switch every hybrid seam reads**
- `runtimeMode` — `'expo-go' | 'native' | 'web' | 'test'`
- `storageBackend` — `'native' | 'fallback' | 'missing'`

The `runtime.test.ts` suite pins the full matrix, including the
**broken-standalone** case: a `standalone`/`bare` build where the Nitro module
is somehow absent gets `storageBackend === 'missing'` (see §4), never a silent
`'fallback'`.

## 3. Native dependency isolation — `src/lib/storage/`

The crash this design prevents: `react-native-mmkv`'s module load reaches into
`react-native-nitro-modules`, which runs
`TurboModuleRegistry.getEnforcing('NitroModules')` **at import time** — a
hard `ModuleNotFoundError` inside Expo Go.

Isolation rules:

- `src/lib/storage/native.ts` — the **only file in the repo that imports
  `react-native-mmkv`**. It lazy-`require()`s it inside
  `getNativeStorage()`, so evaluation happens only when called.
- `src/lib/storage/expo-go.ts` — in-memory `Map` + `AsyncStorage` mirror.
  Must never import MMKV/Nitro (ESLint + review rule; the test suite asserts
  the fallback path is what's live under Jest).
- `src/lib/storage/index.ts` — the public API (`storage`, `getItem`,
  `setItem`, `removeItem`, `storageKind`, `isNativeStorage`,
  `getActiveStorageBackend`). It chooses the adapter **once at module load**
  from `resolveStorageBackend()`:

  | Backend | Runtime | What happens |
  |---|---|---|
  | `native` | dev client / preview / production | `require('./native')` → real MMKV, cached instance, **synchronous — no Promise wrappers** |
  | `fallback` | Expo Go / web / test | `require('./expo-go')` → Map + AsyncStorage, zero native evaluation |
  | `missing` | compiled build without Nitro | **`initStorage` throws** with rebuild instructions |

- Keyboard seam: `src/components/ui/keyboard-aware-scroll-view.tsx` renders a
  plain `ScrollView` unless `isNative`, then lazy-requires
  `react-native-keyboard-controller`. Same pattern in
  `src/app/_layout.tsx` (`KeyboardProvider` vs `React.Fragment`) and
  `modal-keyboard-aware-scroll-view.tsx`.

A try/catch around usage is **not** isolation — the import itself evaluates
the native module. The adapter-file boundary is the isolation.

## 4. MMKV / Nitro initialization & the fail-loud rule

MMKV is initialized once, synchronously, by `getNativeStorage()` in
`native.ts` (idempotent `instance ??=` — no re-creation, no Promises).
Callers use the synchronous surface (`storage.set/getString/…`) exactly as
before the split; Zustand persistence, i18n and theme hooks are unchanged.

**Fail-loud rule (non-negotiable):** a *compiled* build (dev client, preview,
or production) that is missing the Nitro TurboModule at runtime is a **broken
build**. `initStorage('missing')` throws at boot:

> `[storage] a dev-client build / standalone/production build is missing the
> native MMKV (Nitro) module … Rebuild … The app will NOT fall back to
> AsyncStorage in a compiled build.`

Silent downgrade to AsyncStorage in production would mean: lost encryption-at-rest
guarantees, O(n) reads, and — worst of all — nobody noticing. Tests
(`storage.test.ts`) assert the throw message on both fronts.

## 5. Expo Go fallback storage

`expo-go.ts` mirrors MMKV's synchronous surface over an in-memory `Map` and
persists to `@react-native-async-storage/async-storage` (present in Expo Go,
web, and Jest). Details:

- **Hydration on boot:** it replays `AsyncStorage.getAllKeys()` into the
  Map; writes that land *before* hydration finishes are queued and re-applied
  after, so an early write is never clobbered by a stale read.
- **Listener parity:** `addOnValueChangedListener` works identically to MMKV,
  which is what `useIsFirstTime` / theme / i18n hooks subscribe to.
- **Keys & serialization unchanged:** same key names, same JSON helpers —
  nothing app-visible migrates.

## 6. What actually ships inside SDK 58's Expo Go binary

Expo Go 58 bundles a fixed module set. Practically:

- **Available in Expo Go:** core RN + the Expo SDK 58 modules,
  `@react-native-async-storage/async-storage`, `react-native-worklets`
  **native binary frozen at 0.13.0** (the JS side must stay on 0.13.x — see
  `docs/architecture/hybrid-runtime.md`), FlashList's JS (it ships its
  native part in dev-client builds but the pure-JS fallback runs fine in
  Expo Go), pure-JS packages generally.
- **NOT available in Expo Go:** `react-native-mmkv` +
  `react-native-nitro-modules` (C++/Nitro),
  `react-native-keyboard-controller`, `react-native-restart`, anything with a
  native pod/gradle module.

Rule of thumb: if `expo install` added a native directory to the package, it
needs a dev-client build to actually work.

## 7. How to add a native dependency safely

1. `bunx expo install <pkg>` (Bun, per the PM log).
2. If it has native code:
   - Wrap every import in an **adapter file** that is lazy-`require()`d only
     behind `isNative` (copy the `src/lib/storage/native.ts` pattern).
   - If it needs a provider at the root, gate it in `_layout.tsx` the way
     `KeyboardProvider` is gated.
   - Add its Jest mock to `jest-setup.ts` in the **same commit**.
   - Do **not** touch `android/` or `ios/` — CNG + config plugins only.
3. Verify both runtimes: `bun run start:go` (must run with the package
   inactive) and a dev-client build (`bun android` / `eas build
   --profile development`).
4. Update the doc that owns the seam (1:1 rule) and this file's §6 table if
   the package is relevant to Expo Go availability.

## 8. What requires a native rebuild

| Change | Rebuild? |
|---|---|
| JS-only package or app code | No — OTA/Metro only |
| Adding/removing a native module | **Yes** — `bun android` / `bun ios` / `eas build` |
| Changing `app.config.ts` native fields, icons, badges | **Yes** (prebuild/EAS) |
| Bumping a native dep's version | **Yes** |
| Expo Go module set mismatch (e.g. worklets 0.14 JS vs 0.13 native) | Expo Go cannot be rebuilt — pin the JS version instead |

## 9. How to test both runtimes

- `bun run test` (Jest) — the fallback path: `classifyRuntime` is pure, so
  every environment is unit-testable via signal objects; the live Jest
  runtime exercises the fallback adapter, and `initStorage('native'/'missing')`
  are tested directly against the mocked MMKV.
- `bun run start:go` + Expo Go 58 on a device — the real fallback runtime:
  storage must round-trip via AsyncStorage; no native crash on boot.
- `bun run start:native` with a dev-client build (`bun android` / `bun ios`,
  or `eas build --profile development`) — `getActiveStorageBackend()` must
  report `'native'` and the app must use real MMKV + keyboard-controller.
- A deliberately broken compiled build is what §4's throw is for: if it ever
  fires, rebuild — do not "fix" it by adding a fallback.

## 10. How production keeps its native functionality

Production (EAS `production` profile, `storeClient` dev clients and
`standalone` builds alike) compiles the pods/gradle projects with MMKV +
Nitro + keyboard-controller + worklets. At boot, the probe finds
`NitroModules`, `classifyRuntime` yields `storageBackend === 'native'`, and
the app runs the C++ store and native keyboard APIs end-to-end. Expo Go
compatibility code is **dead weight in that binary, not an active path** —
the fallback adapter is never even loaded, and if the probe ever failed in a
compiled build the app would crash at boot by design rather than silently
degrade.

---
Last verified against: `expo@^58.0.0`, `react-native@0.88.1`,
`react-native-mmkv@^4.3.2`, `react-native-nitro-modules` (Nitro),
`react-native-keyboard-controller@^1.22.7`, `bun@1.x` — 2026-12-08
