import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform, TurboModuleRegistry } from 'react-native';

/**
 * Single source of truth for "which runtime am I in?" and "can I load native
 * (C++ / Nitro / JSI) modules?"
 *
 * ## Why two signals, not one
 *
 * `Constants.executionEnvironment` alone cannot tell Expo Go apart from a dev
 * client — *both* report `ExecutionEnvironment.StoreClient` ("Expo Go **or** a
 * development build built with `expo-dev-client`"). It can, however, tell us
 * whether we are in a managed context (`storeClient`) versus a compiled
 * `standalone` build. That is the coarse switch.
 *
 * The fine switch is a **capability probe**: whether the Nitro TurboModule is
 * actually registered in the running binary. Native C++ modules
 * (`react-native-mmkv`, `react-native-nitro-modules`) are only linked into a
 * compiled build (dev client / preview / production). Expo Go ships a fixed
 * module set that does NOT include them. Probing the registry directly is the
 * only detection that is correct in every environment, including a *broken*
 * compiled build that is missing Nitro — that case must fail loudly, not
 * silently fall back.
 *
 * We deliberately do **not** rely on the deprecated `Constants.appOwnership`
 * field; the capability probe plus `executionEnvironment` is sufficient and is
 * documented, stable API.
 */

// Nitro registers its TurboModule under this name. It is the sentinel for
// "the C++/Nitro native modules are present in this binary."
const NITRO_TURBO_MODULE = 'NitroModules';

export type RuntimeMode = 'expo-go' | 'native' | 'web' | 'test';

/** Which storage backend the runtime should use, or `'missing'` to fail loud. */
export type StorageBackend = 'native' | 'fallback' | 'missing';

/**
 * Raw, observable signals that fully determine the runtime classification.
 * Everything in this object is readable without side effects, so it can be
 * synthesized in unit tests to exercise any environment.
 */
export type RuntimeSignals = {
  /** `Constants.executionEnvironment` — `storeClient` / `standalone` / `bare`. */
  executionEnvironment: ExecutionEnvironment | (string & {});
  /** Result of the capability probe — is the Nitro TurboModule registered? */
  nitroModulePresent: boolean;
  /** `Platform.OS === 'web'`. */
  isWeb: boolean;
  /** Running under Jest / Vitest. */
  isTest: boolean;
};

/** The fully-derived view of the runtime. Pure function of the signals. */
export type RuntimeClassification = {
  isStoreClient: boolean;
  hasNativeModules: boolean;
  isExpoGo: boolean;
  isNative: boolean;
  runtimeMode: RuntimeMode;
  storageBackend: StorageBackend;
};

/**
 * Pure classifier. Given the raw signals, derive the full runtime view.
 * Kept pure (no module-load side effects) so it can be unit-tested for every
 * environment — Expo Go, dev client, standalone/production, web, test, and
 * the "broken standalone missing Nitro" fail-loud case.
 *
 * Fail-loud rule encoded here: a compiled build (`standalone`, or a
 * `storeClient` dev build) that reports `nitroModulePresent === false` gets
 * `storageBackend === 'missing'` — the storage entry point turns that into a
 * hard error. Only the genuinely-fallback contexts (Expo Go, web, tests) get
 * `'fallback'`.
 */
export function classifyRuntime(s: RuntimeSignals): RuntimeClassification {
  const isStoreClient = s.executionEnvironment === ExecutionEnvironment.StoreClient;

  // The native module set is only ever present in a *real* native runtime.
  // Web and test short-circuit to "no native modules" — the probe is not run.
  const hasNativeModules = s.isWeb || s.isTest ? false : s.nitroModulePresent;

  const isExpoGo = isStoreClient && !hasNativeModules;
  const isNative = hasNativeModules;

  const runtimeMode: RuntimeMode = s.isTest
    ? 'test'
    : s.isWeb
      ? 'web'
      : hasNativeModules
        ? 'native'
        : 'expo-go';

  let storageBackend: StorageBackend;
  if (hasNativeModules) {
    storageBackend = 'native';
  }
  else if (s.isWeb || s.isTest || isStoreClient) {
    storageBackend = 'fallback';
  }
  else {
    // standalone / bare compiled build with no Nitro: fail loud, don't degrade.
    storageBackend = 'missing';
  }

  return {
    isStoreClient,
    hasNativeModules,
    isExpoGo,
    isNative,
    runtimeMode,
    storageBackend,
  };
}

// ---------------------------------------------------------------------------
// Live signals (computed once at module load, on a real runtime).
// ---------------------------------------------------------------------------

/** Detect the Jest / Vitest worker so the probe short-circuits in unit tests. */
function detectIsTest(): boolean {
  const g = globalThis as {
    process?: { env?: Record<string, string | undefined> };
  };
  return g.process?.env?.JEST_WORKER_ID != null
    || g.process?.env?.VITEST_WORKER_ID != null;
}

export const isWeb: boolean = Platform.OS === 'web';
export const isTest: boolean = detectIsTest();

export const executionEnvironment: ExecutionEnvironment
  = Constants.executionEnvironment;

/**
 * Capability probe. `TurboModuleRegistry.get` (non-enforcing) returns `null`
 * for a missing module instead of throwing, so this is always safe to call —
 * in Expo Go it yields `null` (module absent), in a compiled build it yields
 * the module. Web and test short-circuit to `false` before probing.
 */
export function detectHasNativeModules(): boolean {
  if (isWeb || isTest)
    return false;
  try {
    return TurboModuleRegistry.get(NITRO_TURBO_MODULE) != null;
  }
  catch {
    return false;
  }
}

const liveSignals: RuntimeSignals = {
  executionEnvironment,
  nitroModulePresent: detectHasNativeModules(),
  isWeb,
  isTest,
};

const live = classifyRuntime(liveSignals);

// ---------------------------------------------------------------------------
// Convenience exports — the switches every hybrid seam reads.
// ---------------------------------------------------------------------------

/** Managed context: Expo Go **or** a dev client. */
export const isStoreClient: boolean = live.isStoreClient;

/**
 * `true` when the compiled native modules (Nitro / MMKV / keyboard-controller)
 * are actually available in this binary. This is the switch every hybrid seam
 * (storage, keyboard) reads — NOT `isExpoGo`.
 */
export const hasNativeModules: boolean = live.hasNativeModules;

/**
 * A managed context where the native modules are absent — i.e. genuinely
 * running inside the Expo Go app.
 */
export const isExpoGo: boolean = live.isExpoGo;

/** `true` when we can load the real native modules. */
export const isNative: boolean = live.isNative;

export const runtimeMode: RuntimeMode = live.runtimeMode;

/**
 * Resolve the storage backend for the *live* runtime. `'missing'` means a
 * compiled build is missing Nitro — `src/lib/storage` turns that into a hard
 * error so a bad production build can never silently use AsyncStorage.
 */
export function resolveStorageBackend(): StorageBackend {
  return live.storageBackend;
}
