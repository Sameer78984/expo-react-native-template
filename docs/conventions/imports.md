# Imports

> **Load when:** creating or moving files, writing an import statement, or
> checking the native-module import rule.

TL;DR: absolute imports via the `@/` alias, always. Feature-based folders. No
relative imports, no direct native-module top-level imports.

## The alias

`tsconfig.json` + `babel-plugin-module-resolver` + `eslint-import-resolver-typescript`
all agree: `@/` maps to `./src/`.

```ts
// ✅
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/features/auth/use-auth-store';
import { storage } from '@/lib/storage';

// ❌
import { Button } from '../../components/ui/button';
```

ESLint enforces this — `no-restricted-imports` blocks relative paths that
climb out of the current feature; the import resolver makes `@/` type-check.

## Feature-based structure

`src/features/<name>/` owns a slice of the app:

```
src/features/auth/
├── api.ts                    # query keys + hooks (TanStack Query)
├── components/
│   └── login-form.tsx        # feature-specific UI
├── screens/                  # if the feature has its own screens
└── use-auth-store.tsx        # Zustand store (feature-global state)
```

- Cross-feature imports go **up** through `@/features/<other>/…` — never
  reach into another feature's internals.
- Shared, feature-agnostic code goes to `src/components/ui/` or `src/lib/`.
- Routes stay in `src/app/`; if a route is really about one feature, the file
  re-exports the feature's screen component.

## Native-module import rule

Never top-level-import a native-only package (`react-native-mmkv`,
`react-native-nitro-modules`, `react-native-keyboard-controller`,
`react-native-restart`). Go through the hybrid seams:

- storage → `src/lib/storage/` (public API `src/lib/storage/index.ts`;
  `native.ts` is the only file allowed to import MMKV, and it is
  lazy-required behind the capability probe)
- keyboard → `src/components/ui/keyboard-aware-scroll-view.tsx`
- restart → lazy `require()` guarded by `isNative` (and only in native
  code paths)

Every hybrid seam reads `isNative` from `src/lib/runtime.ts` (capability
probe for the Nitro TurboModule), not scattered checks. Details:
[../architecture/hybrid-runtime.md](../architecture/hybrid-runtime.md) and
[../EXPO_RUNTIME_ARCHITECTURE.md](../EXPO_RUNTIME_ARCHITECTURE.md).

---
Last verified against: `react-native@0.88.1`, `expo@^58.0.0`, `bun@1.x` —
2026-12-07
