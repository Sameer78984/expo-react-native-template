import type { StorageLike } from './types';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * In-memory + AsyncStorage fallback storage.
 *
 * Used when the native (C++/Nitro) modules are NOT available: the Expo Go app,
 * the web target, and the Jest/Vitest environment. It mirrors the synchronous
 * `MMKV` surface the rest of the app relies on (sync `getString`/`set`/`remove`)
 * over an in-memory `Map`, while persisting to `AsyncStorage` (which is present
 * in all three of those runtimes) so values survive a restart.
 *
 * This module must NOT import `react-native-mmkv` or anything that reaches the
 * Nitro TurboModule — that would re-introduce the Expo Go crash.
 */

// Whether to mirror writes to AsyncStorage. Enabled for the in-app fallback
// (Expo Go / web, where this is the real backend). Tests can disable it to keep
// the mocked AsyncStorage quiet.
let enableMirror = true;
export function setExpoGoStorageMirror(enabled: boolean) {
  enableMirror = enabled;
}

type Value = boolean | string | number | ArrayBuffer;

// The read-only + listener surface is pure over the in-memory `store`, so it
// is factored out (keeping `createExpoGoStorage` within the project's
// max-lines-per-function limit and the read API easy to reason about).
function createAccessors(store: Map<string, Value>) {
  return {
    getString: (key: string) => {
      const v = store.get(key);
      return typeof v === 'string' ? v : undefined;
    },
    getNumber: (key: string) => {
      const v = store.get(key);
      return typeof v === 'number' ? v : undefined;
    },
    getBoolean: (key: string) => {
      const v = store.get(key);
      return typeof v === 'boolean' ? v : undefined;
    },
    getBuffer: (key: string) => {
      const v = store.get(key);
      return v instanceof ArrayBuffer ? v : undefined;
    },
    contains: (key: string) => store.has(key),
    getAllKeys: () => Array.from(store.keys()),
  };
}

function createExpoGoStorage(): StorageLike {
  const store = new Map<string, Value>();
  const listeners = new Set<(key: string) => void>();
  let hydrated = false;
  // Writes that land before the async hydration finishes. Hydration only ever
  // *adds* keys it reads back from AsyncStorage, so we re-apply these after the
  // snapshot to guarantee a very early write is not clobbered by a stale read.
  let pending: Array<{ op: 'set' | 'remove'; key: string; value?: Value }> = [];

  const notify = (key: string) => {
    for (const listener of listeners)
      listener(key);
  };

  const persistSet = (key: string, value: Value) => {
    if (enableMirror)
      AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
  };
  const persistRemove = (key: string) => {
    if (enableMirror)
      AsyncStorage.removeItem(key).catch(() => {});
  };

  const hydrate = async () => {
    if (hydrated)
      return;
    hydrated = true;
    if (enableMirror) {
      try {
        const keys = await AsyncStorage.getAllKeys();
        if (keys.length > 0) {
          const entries = await AsyncStorage.multiGet(keys);
          for (const [key, raw] of entries) {
            if (raw === null)
              continue;
            try {
              store.set(key, JSON.parse(raw) as Value);
            }
            catch {
              store.set(key, raw);
            }
          }
        }
      }
      catch (e) {
        console.warn('Failed to hydrate fallback storage (AsyncStorage):', e);
      }
    }
    // Re-apply any writes that were made before hydration finished.
    for (const w of pending) {
      if (w.op === 'set')
        store.set(w.key, w.value as Value);
      else
        store.delete(w.key);
    }
    pending = [];
  };

  hydrate();

  return {
    id: 'expo-go-async-storage',
    set(key, value) {
      store.set(key, value);
      persistSet(key, value);
      if (!hydrated)
        pending.push({ op: 'set', key, value });
      notify(key);
    },
    ...createAccessors(store),
    remove(key) {
      const had = store.delete(key);
      if (had) {
        persistRemove(key);
        if (!hydrated)
          pending.push({ op: 'remove', key });
        notify(key);
      }
      return had;
    },
    clearAll() {
      const before = Array.from(store.keys());
      store.clear();
      if (enableMirror)
        AsyncStorage.clear().catch(() => {});
      for (const key of before)
        notify(key);
    },
    addOnValueChangedListener(listener) {
      listeners.add(listener);
      return {
        remove() {
          listeners.delete(listener);
        },
      };
    },
  };
}

export const expoGoStorage: StorageLike = createExpoGoStorage();
