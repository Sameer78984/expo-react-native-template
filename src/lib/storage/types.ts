/**
 * The synchronous storage surface every backend must implement.
 *
 * This mirrors the subset of `react-native-mmkv`'s `MMKV` interface the app
 * actually uses, so an in-memory + AsyncStorage fallback (Expo Go / web /
 * tests) and the real C++/Nitro MMKV (compiled builds) are interchangeable
 * behind one type.
 *
 * - Keep this in sync with the real MMKV API. If you add a field to
 *   `MMKV`-typed call sites, add it here and implement it in both
 *   `expo-go.ts` and `native.ts`.
 * - Values follow MMKV's semantics: `string` / `number` / `boolean` /
 *   `ArrayBuffer`.
 */
export type StorageLike = {
  id: string;
  set: (key: string, value: boolean | string | number | ArrayBuffer) => void;
  getString: (key: string) => string | undefined;
  getNumber: (key: string) => number | undefined;
  getBoolean: (key: string) => boolean | undefined;
  getBuffer: (key: string) => ArrayBuffer | undefined;
  contains: (key: string) => boolean;
  remove: (key: string) => boolean;
  clearAll: () => void;
  getAllKeys: () => string[];
  addOnValueChangedListener: (listener: (changedKey: string) => void) => { remove: () => void };
};

/**
 * Which backend `storage` is backed by at boot. Exported for tests and for
 * diagnostics — a compiled build must report `'native'` (or fail loudly),
 * never `'fallback'`.
 */
export type StorageBackendKind = 'native' | 'fallback';
