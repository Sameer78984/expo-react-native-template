import {
  useCallback,
  useSyncExternalStore,
} from 'react';

import { storage } from '../storage';

const IS_FIRST_TIME = 'IS_FIRST_TIME';

/**
 * Track the boolean flag for `IS_FIRST_TIME` through the *shared* storage
 * instance so it works identically in both runtimes:
 * - native (dev client / production) → backed by C++/Nitro MMKV
 * - Expo Go / web / tests → backed by the in-memory + AsyncStorage fallback
 *
 * This deliberately does NOT import `useMMKVBoolean` from `react-native-mmkv`.
 * That module reaches the Nitro TurboModule at load, so importing it at top
 * level would crash Expo Go. `storage.addOnValueChangedListener` is part of the
 * common storage surface, so a plain `useSyncExternalStore` subscription covers
 * both backends.
 */

function subscribe(onStoreChange: () => void) {
  const listener = storage.addOnValueChangedListener((changedKey) => {
    if (changedKey === IS_FIRST_TIME)
      onStoreChange();
  });
  return () => listener.remove();
}

const getSnapshot = () => storage.getBoolean(IS_FIRST_TIME);

export function useIsFirstTime() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const setIsFirstTime = useCallback(
    (value: boolean | ((prev: boolean) => boolean)) => {
      const prev = storage.getBoolean(IS_FIRST_TIME) ?? true;
      const next = typeof value === 'function' ? value(prev) : value;
      storage.set(IS_FIRST_TIME, next);
    },
    [],
  );

  // First launch: the key is absent → treat as "first time".
  if (raw === undefined)
    return [true, setIsFirstTime] as const;
  return [raw, setIsFirstTime] as const;
}
