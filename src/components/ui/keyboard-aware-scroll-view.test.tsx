import type { ReactNode } from 'react';
import type { ScrollViewProps } from 'react-native';

import {
  cleanup,
  render,
  screen,
} from '@/lib/test-utils';

type KasvModule = { KeyboardAwareScrollView: (props: ScrollViewProps) => ReactNode };

// A mutable holder the `@/lib/runtime` mock reads through getters. Because the
// mock exposes `isNative` as a *getter*, re-requiring the KASV module after
// `jest.resetModules()` picks up the current value on every render.
const mockRuntime = {
  isNative: false,
  isExpoGo: true,
  hasNativeModules: false,
  isStoreClient: true,
};

jest.mock('@/lib/runtime', () => ({
  get isNative() {
    return mockRuntime.isNative;
  },
  get isExpoGo() {
    return mockRuntime.isExpoGo;
  },
  get hasNativeModules() {
    return mockRuntime.hasNativeModules;
  },
  get isStoreClient() {
    return mockRuntime.isStoreClient;
  },
  classifyRuntime: jest.requireActual('@/lib/runtime').classifyRuntime,
  resolveStorageBackend: () => 'fallback',
  detectHasNativeModules: () => false,
}));

jest.mock('react-native-keyboard-controller', () => {
  const { ScrollView: RNScrollView } = jest.requireActual('react-native');
  return {
    KeyboardAwareScrollView: (props: ScrollViewProps) => {
      const { children, ...rest } = props;
      // `{...rest}` first so the marker testID always wins over any
      // `testID` the caller forwarded through the component.
      return <RNScrollView {...rest} testID="kcc-kasv">{children}</RNScrollView>;
    },
    KeyboardProvider: ({ children }: { children: ReactNode }) => children,
  };
});

function renderKasv(native: boolean, testID: string) {
  mockRuntime.isNative = native;
  mockRuntime.isExpoGo = !native;
  mockRuntime.hasNativeModules = native;
  mockRuntime.isStoreClient = !native;

  // Re-require the component so it re-reads the mocked `isNative` getter.
  jest.resetModules();
  const mod = require('./keyboard-aware-scroll-view') as KasvModule;
  return render(
    <mod.KeyboardAwareScrollView testID={testID}>content</mod.KeyboardAwareScrollView>,
  );
}

afterEach(cleanup);

describe('keyboardAwareScrollView', () => {
  it('falls back to a plain ScrollView when the native modules are absent', () => {
    renderKasv(false, 'fallback-kasv');
    // The fallback renders a host ScrollView carrying the caller's testID,
    // and never the keyboard-controller branch.
    expect(screen.getByTestId('fallback-kasv')).toBeDefined();
    expect(screen.queryByTestId('kcc-kasv')).toBeNull();
  });

  it('lazy-loads the native keyboard-controller component when native is present', () => {
    renderKasv(true, 'native-kasv');
    expect(screen.getByTestId('kcc-kasv')).toBeDefined();
    expect(screen.queryByTestId('native-kasv')).toBeNull();
  });
});
