# Performance — Boilerplate

> **Load when:** logging a performance hit you just fixed (append a checkbox
> entry). For *choosing* a technique, open `rn-best-practices.md` first.

TL;DR: this is a checklist, not a finished essay. Each entry is a rule the
template ships with (or a trap that already bit us) — fill in the details as
you hit them. Keep entries short; link to a source doc when the detail lives
elsewhere.

## List (fill in as you go)

- [x] **Native modules are lazy-required behind `isExpoGo`** — MMKV and
  keyboard-controller are never evaluated in Expo Go. Rule: no top-level
  imports of native-only packages. Details:
  [../architecture/hybrid-runtime.md](../architecture/hybrid-runtime.md).
- [x] **Hybrid storage is synchronous** (`SyncStorage`) — MMKV is sync; the
  AsyncStorage fallback in Expo Go is wrapped to mirror that shape. Don't
  await it in render paths.
- [ ] **List rendering** — use `FlashList` (`@shopify/flash-list`) for any
  unbounded or long list; reserve `FlatList` for short, known-length lists.
  Details: [rn-best-practices.md](rn-best-practices.md).
- [ ] **Animations** — `moti` / Reanimated worklets only; no JS-thread
  animations in scroll-driven code.
- [ ] **Images** — `expo-image` (async, memory-disk caching). Never plain
  `Image` for network content.
- [ ] **Bundle size** — check Metro bundle output after adding a dependency;
  `react-query-kit` pulls in devtools, gated behind the dev plugin.
- [ ] **JIT / Nitro** — `react-native-nitro-modules` + `react-native-mmkv`
  ship C++; first-launch cost is real on device. Note it here with a number
  when measured.
- [ ] **Hermes bytecode** — production builds ship `.hbc`; confirm
  `eas.json` profiles enable it where appropriate (see
  [../release/eas-profiles.md](../release/eas-profiles.md)).

## How to add an entry

1. Hit the problem in code first — no speculative entries.
2. Add a one-line bullet + check the box when the fix lands.
3. If the detail needs more than 3 lines, put it in
   [rn-best-practices.md](rn-best-practices.md) and link here.

---
Last verified against: `react-native@0.88.1`, `expo@^58.0.0`, `bun@1.x` —
2026-12-07
