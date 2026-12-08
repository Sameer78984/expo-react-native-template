import {
  act,
  cleanup,
  renderHook,
} from '@/lib/test-utils';

import { storage } from '../storage';
import { useIsFirstTime } from './use-is-first-time';

afterEach(() => {
  cleanup();
  storage.remove('IS_FIRST_TIME');
});

describe('useIsFirstTime', () => {
  it('reports "first time" when the key is unset', () => {
    storage.remove('IS_FIRST_TIME');
    const { result } = renderHook(() => useIsFirstTime());
    expect(result.current[0]).toBe(true);
  });

  it('reports the stored value once it is set to false', () => {
    storage.set('IS_FIRST_TIME', false);
    const { result } = renderHook(() => useIsFirstTime());
    expect(result.current[0]).toBe(false);
  });

  it('setter writes through to the shared storage instance', () => {
    const { result } = renderHook(() => useIsFirstTime());
    act(() => {
      result.current[1](false);
    });
    expect(storage.getBoolean('IS_FIRST_TIME')).toBe(false);
    expect(result.current[0]).toBe(false);
  });

  it('setter accepts an updater function', () => {
    storage.set('IS_FIRST_TIME', true);
    const { result } = renderHook(() => useIsFirstTime());
    act(() => {
      result.current[1](prev => !prev);
    });
    expect(storage.getBoolean('IS_FIRST_TIME')).toBe(false);
    expect(result.current[0]).toBe(false);
  });
});
