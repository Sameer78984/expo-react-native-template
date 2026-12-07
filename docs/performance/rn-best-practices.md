# React Native / Expo Best Practices

> **Load when:** picking a list/animation/image/memoization approach, or
> investigating jank or bundle size.

TL;DR: list vs. animation vs. image vs. memoization — which tool for which job,
in this project.

## Lists

- **`FlashList`** (`@shopify/flash-list` ~2.3.2) — default for anything that
  can be long. It renders off-main-thread and supports virtualized `windowSize`,
  `estimatedItemSize`, and `drawDistance`.
- **`FlatList`** — only for short, bounded lists (settings screens, 5–10 rows).
- **Plain `ScrollView` + `View` map** — for form-like layouts that don't
  virtualize; prefer `KeyboardAwareScrollView` when inputs are involved (see
  [../conventions/imports.md](../conventions/imports.md) for the import rule).
- Rules: stable `keyExtractor`, fixed `estimatedItemSize`, no state updates
  per-item that re-render the whole list.

## Animation

- `moti` (v0.30) is the project's animation layer on top of
  `react-native-reanimated` 4.7.1 + `react-native-worklets`.
- Keep animation values in worklets; don't animate state on the JS thread for
  anything scroll- or gesture-driven.
- `react-native-gesture-handler` ~3.3.0 for gestures; root provider is mounted
  in `src/app/_layout.tsx` (`GestureHandlerRootView`).

## Images

- `expo-image` only — async loading, memory + disk cache, blurhash
  placeholder support. Plain `Image` from react-native for network content is
  a no.
- Local assets: `@expo/image-utils`/`react-native-assets-legacy` via
  `require('./asset.png')` is fine; prefer `expo-image` component with the
  source.

## Memoization

- `React.memo` on presentational components whose props are mostly
  primitives; skip it on components that receive a new object/function every
  render — it's counterproductive.
- `useCallback`/`useMemo` only when the value feeds a `React.memo` child or a
  worklet boundary; otherwise they're noise.
- `lodash.memoize` is available for pure expensive functions (used in
  `src/lib/i18n/utils.tsx` for translation lookups).

## Keyboard

- Use `KeyboardAwareScrollView` (native: react-native-keyboard-controller,
  Expo Go: plain `ScrollView`). Details in
  [../architecture/hybrid-runtime.md](../architecture/hybrid-runtime.md).

## Pitfalls (log them here as you hit them)

- `react-native-restart` is native-only — it will not load in Expo Go. It is
  excluded from `expo.doctor` in `package.json` for this reason. Use it only
  in native dev-client builds.
- MMKV is synchronous; never `await` it. The AsyncStorage fallback is
  wrapped to the same sync shape — don't "fix" it into async.

---
Last verified against: `react-native@0.88.1`, `@shopify/flash-list@~2.3.2`,
`moti@^0.30.0`, `bun@1.x` — 2026-12-07
