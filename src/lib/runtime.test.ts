import type { RuntimeSignals } from './runtime';

import { ExecutionEnvironment } from 'expo-constants';
import {
  classifyRuntime,

} from './runtime';

// A pure classifier makes the detection logic unit-testable for every
// environment without touching the live runtime probe. These are the exact
// signal combinations each real environment produces.
const signals = {
  // Expo Go: managed context, Nitro TurboModule absent, not web/test.
  expoGo: {
    executionEnvironment: ExecutionEnvironment.StoreClient,
    nitroModulePresent: false,
    isWeb: false,
    isTest: false,
  },
  // Dev client / preview / production: managed or standalone context with the
  // C++ modules linked in.
  devClient: {
    executionEnvironment: ExecutionEnvironment.StoreClient,
    nitroModulePresent: true,
    isWeb: false,
    isTest: false,
  },
  standaloneProd: {
    executionEnvironment: ExecutionEnvironment.Standalone,
    nitroModulePresent: true,
    isWeb: false,
    isTest: false,
  },
  // A broken standalone build: Nitro should be linked in but is missing.
  brokenStandalone: {
    executionEnvironment: ExecutionEnvironment.Standalone,
    nitroModulePresent: false,
    isWeb: false,
    isTest: false,
  },
  web: {
    executionEnvironment: ExecutionEnvironment.StoreClient,
    nitroModulePresent: false,
    isWeb: true,
    isTest: false,
  },
  test: {
    executionEnvironment: ExecutionEnvironment.StoreClient,
    nitroModulePresent: false,
    isWeb: false,
    isTest: true,
  },
} satisfies Record<string, RuntimeSignals>;

describe('classifyRuntime', () => {
  it('detects Expo Go as a managed context with no native modules', () => {
    const r = classifyRuntime(signals.expoGo);
    expect(r.isExpoGo).toBe(true);
    expect(r.isNative).toBe(false);
    expect(r.isStoreClient).toBe(true);
    expect(r.runtimeMode).toBe('expo-go');
    expect(r.storageBackend).toBe('fallback');
  });

  it('detects a dev-client build as native (does NOT downgrade)', () => {
    const r = classifyRuntime(signals.devClient);
    expect(r.isExpoGo).toBe(false);
    expect(r.isNative).toBe(true);
    expect(r.runtimeMode).toBe('native');
    expect(r.storageBackend).toBe('native');
  });

  it('detects a standalone/production build as native', () => {
    const r = classifyRuntime(signals.standaloneProd);
    expect(r.isNative).toBe(true);
    expect(r.isStoreClient).toBe(false);
    expect(r.runtimeMode).toBe('native');
    expect(r.storageBackend).toBe('native');
  });

  it('fails loud when a compiled standalone build is missing Nitro', () => {
    const r = classifyRuntime(signals.brokenStandalone);
    expect(r.isNative).toBe(false);
    expect(r.storageBackend).toBe('missing');
  });

  it('treats web as a fallback context (probe never runs)', () => {
    const r = classifyRuntime(signals.web);
    expect(r.hasNativeModules).toBe(false);
    expect(r.runtimeMode).toBe('web');
    expect(r.storageBackend).toBe('fallback');
  });

  it('treats the test worker as a fallback context', () => {
    const r = classifyRuntime(signals.test);
    expect(r.runtimeMode).toBe('test');
    expect(r.storageBackend).toBe('fallback');
  });

  it('never marks a native build as Expo Go (enum ambiguity is resolved)', () => {
    // Both storeClient-with-module and standalone-with-module are native;
    // only storeClient-without-module is Expo Go.
    const dev = classifyRuntime(signals.devClient);
    const go = classifyRuntime(signals.expoGo);
    expect(dev.isExpoGo).toBe(false);
    expect(go.isExpoGo).toBe(true);
  });
});
