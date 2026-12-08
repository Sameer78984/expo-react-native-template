import type { MMKV } from 'react-native-mmkv';

import type { StorageBackendKind, StorageLike } from './types';
import type { StorageBackend } from '@/lib/runtime';

import {
  isStoreClient,
  resolveStorageBackend,
} from '@/lib/runtime';

/**
 * Public hybrid storage API. Callers import `storage` / `getItem` / `setItem` /
 * `removeItem` from `@/lib/storage` — nothing else. The backend chosen at boot
 * is invisible to them:
 *
 * - **native** (compiled dev client / preview / production): the real
 *   C++/Nitro MMKV, loaded lazily from `./native` and only because the runtime
 *   capability probe (`hasNativeModules`) confirmed it is actually linked in.
 * - **fallback** (Expo Go, web, tests): in-memory `Map` + AsyncStorage, from
 *   `./expo-go`. No native module is ever evaluated on this path.
 *
 * **Fail-loud rule:** a *compiled* build (store-client dev client or standalone
 * production) that is somehow missing the native MMKV module must NOT silently
 * downgrade to the slower fallback. `initStorage` throws instead — a production
 * build that can't reach its storage backend is a broken build, and it should
 * say so loudly at boot rather than quietly using AsyncStorage.
 */

type StorageInstance = {
  storage: MMKV;
  kind: StorageBackendKind;
  isNativeStorage: boolean;
};

function loadNative(): StorageLike {
  return require('./native').getNativeStorage() as unknown as StorageLike;
}

function loadFallback(): StorageLike {
  return require('./expo-go').expoGoStorage;
}

/**
 * Build the storage instance for a given backend. Exported so the native and
 * fail-loud paths are directly unit-testable without needing to mock the live
 * runtime probe. The module-level default below simply calls this with the
 * live resolution.
 *
 * @throws when `backend` is `'missing'` (a compiled build with no native MMKV).
 */
export function initStorage(backend: StorageBackend): StorageInstance {
  if (backend === 'native')
    return { storage: loadNative() as MMKV, kind: 'native', isNativeStorage: true };

  if (backend === 'fallback')
    return { storage: loadFallback() as MMKV, kind: 'fallback', isNativeStorage: false };

  // backend === 'missing': compiled build without the native module. Fail loud.
  const where = isStoreClient ? 'a dev-client build' : 'a standalone/production build';
  throw new Error(
    `[storage] ${where} is missing the native MMKV (Nitro) module. `
    + 'This build was compiled with `react-native-mmkv` and `react-native-nitro-modules` '
    + 'but the Nitro TurboModule was not found at runtime. '
    + 'Rebuild the native project (`bun android` / `bun ios`, or '
    + '`eas build --profile development`) so the C++ modules are linked in. '
    + 'The app will NOT fall back to AsyncStorage in a compiled build.',
  );
}

const liveInstance = initStorage(resolveStorageBackend());

export const storage: MMKV = liveInstance.storage;
export const storageKind: StorageBackendKind = liveInstance.kind;
export const isNativeStorage: boolean = liveInstance.isNativeStorage;
export { hasNativeModules } from '@/lib/runtime';

/** Re-exported for callers that only need the pure classifier. */
export { classifyRuntime, type RuntimeSignals } from '@/lib/runtime';

/**
 * The backend `storage` is currently backed by. Exposed for diagnostics /
 * tests: a compiled build must report `'native'` (or have thrown at boot).
 */
export function getActiveStorageBackend(): StorageBackend {
  return isNativeStorage ? 'native' : 'fallback';
}

// Re-exported helpers used by the auth store and other callers (JSON
// (de)serialization on top of the raw MMKV string API).
export function getItem<T>(key: string): T | null {
  const raw = storage.getString(key);
  if (raw === undefined)
    return null;
  try {
    return JSON.parse(raw) as T;
  }
  catch {
    return raw as unknown as T;
  }
}

export function setItem<T>(key: string, value: T): void {
  storage.set(key, JSON.stringify(value));
}

export function removeItem(key: string): void {
  storage.remove(key);
}
