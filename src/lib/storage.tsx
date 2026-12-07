import type { MMKV } from 'react-native-mmkv';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { isExpoGo } from './runtime';

/**
 * Hybrid storage.
 *
 * - **Expo Go** (`isExpoGo === true`): an in-memory MMKV-compatible instance backed by an
 *   in-memory `Map`, hydrated from (and mirrored to) `AsyncStorage`. This keeps the
 *   synchronous `getString` / `set` / `remove` signatures MMKV provides without ever
 *   evaluating the C++/Nitro JSI module, which is not available inside Expo Go.
 * - **Native dev client / production** (`isExpoGo === false`): lazily loads the real
 *   `react-native-mmkv` C++/Nitro storage so its JSI binary is only touched in native builds.
 *
 * The exported `storage` always has the `MMKV` type, so existing callers and Zustand stores
 * keep working unchanged in either runtime.
 */

function createExpoGoMMKV(): MMKV {
  const store = new Map<string, boolean | string | number | ArrayBuffer>();
  let hydrated = false;

  // Hydrate the memory cache from AsyncStorage on boot, then mirror every write/delete back
  // to AsyncStorage so data survives across Expo Go restarts.
  const hydrate = async () => {
    if (hydrated)
      return;
    hydrated = true;
    try {
      const keys = await AsyncStorage.getAllKeys();
      if (keys.length > 0) {
        const entries = await AsyncStorage.multiGet(keys);
        for (const [key, raw] of entries) {
          if (raw === null)
            continue;
          try {
            store.set(key, JSON.parse(raw) as boolean | string | number | ArrayBuffer);
          }
          catch {
            store.set(key, raw);
          }
        }
      }
    }
    catch (e) {
      console.warn('Failed to hydrate AsyncStorage:', e);
    }
  };

  hydrate();

  const impl = {
    get id() {
      return 'expo-go-memory-mmkv';
    },
    get length() {
      return store.size;
    },
    get size() {
      return 0;
    },
    get byteSize() {
      return 0;
    },
    get isReadOnly() {
      return false;
    },
    get isEncrypted() {
      return false;
    },
    set(key: string, value: boolean | string | number | ArrayBuffer) {
      store.set(key, value);
      AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
    },
    getBoolean(key: string) {
      return store.get(key) as boolean | undefined;
    },
    getString(key: string) {
      return store.get(key) as string | undefined;
    },
    getNumber(key: string) {
      return store.get(key) as number | undefined;
    },
    getBuffer(key: string) {
      return store.get(key) as ArrayBuffer | undefined;
    },
    contains(key: string) {
      return store.has(key);
    },
    remove(key: string) {
      const had = store.delete(key);
      if (had)
        AsyncStorage.removeItem(key).catch(() => {});
      return had;
    },
    getAllKeys() {
      return [...store.keys()];
    },
    clearAll() {
      store.clear();
      AsyncStorage.clear().catch(() => {});
    },
    recrypt() {},
    encrypt() {},
    decrypt() {},
    trim() {},
    checkContentChanged() {},
    addOnValueChangedListener() {
      return { remove() {} };
    },
    importAllFrom() {
      return 0;
    },
  };

  return impl as unknown as MMKV;
}

// Lazily load the real C++/Nitro MMKV module — only evaluated in native builds.
let nativeMMKV: MMKV | null = null;
function getNativeMMKV(): MMKV {
  if (!nativeMMKV)
    nativeMMKV = require('react-native-mmkv').createMMKV() as MMKV;
  return nativeMMKV;
}

export const storage: MMKV = isExpoGo ? createExpoGoMMKV() : getNativeMMKV();

// Re-exported helpers used by the auth store and other callers (JSON (de)serialization on top
// of the raw MMKV string API).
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
