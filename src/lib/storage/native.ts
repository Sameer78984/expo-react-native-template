import type { StorageLike } from './types';

/**
 * Native MMKV adapter — the ONLY file that imports `react-native-mmkv`
 * (C++/Nitro). It is `require()`d lazily from `index.ts` and *only* when the
 * runtime capability probe (`hasNativeModules` in `@/lib/runtime`) is true.
 *
 * `react-native-mmkv` re-exports a factory that reaches the Nitro TurboModule
 * at module load, so this file must never be evaluated in Expo Go / web /
 * tests — that is the crash this isolation exists to prevent.
 *
 * We type the instance as `StorageLike` (not MMKV's `MMKV`) so this file's
 * import-time dependency stays a *type-only* import; the runtime value comes
 * exclusively from the deferred `require` below.
 */
type MMKV = StorageLike;

let instance: MMKV | null = null;

/**
 * Load the real C++/Nitro MMKV. Idempotent: subsequent calls return the same
 * instance. Synchronous by design — MMKV is a synchronous store and callers
 * rely on that; no Promise wrapper is introduced.
 */
export function getNativeStorage(): MMKV {
  instance ??= require('react-native-mmkv').createMMKV() as unknown as MMKV;
  return instance;
}
