import {
  getActiveStorageBackend,
  getItem,
  initStorage,
  isNativeStorage,
  removeItem,
  setItem,
  storage,
  storageKind,
} from './index';

// In the Jest environment `classifyRuntime` resolves to `fallback` (isTest),
// so the module-level `storage` below is the in-memory + AsyncStorage
// implementation. The native MMKV is only reachable through
// `initStorage('native')`, which exercises the mocked `react-native-mmkv`.

describe('storage adapter — fallback (Expo Go / web / test)', () => {
  it('round-trips values through the shared storage instance', () => {
    const KEY = 'test.fallback.roundtrip';

    expect(storage.getString(KEY)).toBeUndefined();

    storage.set(KEY, 'hello');
    expect(storage.getString(KEY)).toBe('hello');

    storage.set(KEY, 42);
    expect(storage.getNumber(KEY)).toBe(42);

    storage.set(KEY, true);
    expect(storage.getBoolean(KEY)).toBe(true);

    expect(storage.contains(KEY)).toBe(true);
    expect(storage.getAllKeys()).toContain(KEY);
  });

  it('remove() reports whether the key existed', () => {
    const KEY = 'test.fallback.remove';
    storage.set(KEY, 'x');
    expect(storage.remove(KEY)).toBe(true);
    expect(storage.contains(KEY)).toBe(false);
    expect(storage.remove(KEY)).toBe(false);
  });

  it('exposes the JSON (de)serialization helpers', () => {
    const KEY = 'test.fallback.json';
    expect(getItem<number>(KEY)).toBeNull();

    setItem(KEY, { a: 1, b: [2, 3] });
    expect(getItem<{ a: number; b: number[] }>(KEY)).toEqual({ a: 1, b: [2, 3] });

    removeItem(KEY);
    expect(getItem(KEY)).toBeNull();
  });

  it('clearAll() wipes the store', () => {
    const K1 = 'test.fallback.clear.a';
    const K2 = 'test.fallback.clear.b';
    storage.set(K1, 1);
    storage.set(K2, 2);
    expect(storage.getAllKeys()).toEqual(expect.arrayContaining([K1, K2]));

    storage.clearAll();
    expect(storage.contains(K1)).toBe(false);
    expect(storage.contains(K2)).toBe(false);
  });

  it('reports the fallback backend as active (isolation: no native load)', () => {
    expect(storageKind).toBe('fallback');
    expect(isNativeStorage).toBe(false);
    expect(getActiveStorageBackend()).toBe('fallback');
  });
});

describe('storage adapter — native path (via initStorage)', () => {
  it('loads the (mocked) C++/Nitro MMKV when the backend is native', () => {
    const native = initStorage('native');

    expect(native.kind).toBe('native');
    expect(native.isNativeStorage).toBe(true);
    // The native MMKV instance is cached: a second init returns the very same
    // object (idempotent load), not a fresh MMKV.
    const nativeAgain = initStorage('native');
    expect(nativeAgain.storage).toBe(native.storage);
    // It is a real MMKV-shaped object, not the fallback.
    expect(typeof native.storage.getString).toBe('function');
    expect(typeof native.storage.set).toBe('function');
  });

  it('exposes a native MMKV-shaped instance (module-load, not the fallback)', () => {
    const native = initStorage('native');
    // Assert the loaded object carries the synchronous MMKV surface the app
    // relies on. (The jest MMKV mock's `set` is a no-op, so we assert shape
    // rather than round-trip data through it.)
    expect(typeof native.storage.set).toBe('function');
    expect(typeof native.storage.getString).toBe('function');
    expect(typeof native.storage.getNumber).toBe('function');
    expect(typeof native.storage.getBoolean).toBe('function');
    expect(typeof native.storage.contains).toBe('function');
    expect(typeof native.storage.remove).toBe('function');
    expect(typeof native.storage.clearAll).toBe('function');
    expect(typeof native.storage.getAllKeys).toBe('function');
    expect(typeof native.storage.addOnValueChangedListener).toBe('function');
  });
});

describe('storage adapter — fail-loud', () => {
  it('throws instead of falling back when a compiled build is missing Nitro', () => {
    expect(() => initStorage('missing')).toThrow(/missing the native MMKV/i);
    expect(() => initStorage('missing')).toThrow(/will NOT fall back to AsyncStorage/i);
  });
});
