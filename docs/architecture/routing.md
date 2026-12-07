# Routing

> **Load when:** adding a route/screen/`(group)`, fixing navigation, or
> working on deep links / typed-route `Href`.

TL;DR: Expo Router file conventions. Routes are files under `src/app/`;
`(app)` is the main authenticated stack; `onboarding` and `login` are
top-level screens; providers are conditional on `isExpoGo` in `_layout.tsx`.

## File conventions

- `src/app/_layout.tsx` — root layout: mounts `GestureHandlerRootView`,
  conditional `KeyboardProvider` (native only), `ThemeProvider`, `APIProvider`,
  `BottomSheetModalProvider`, `FlashMessage`, then the root `Stack`.
- `src/app/(app)/` — route group for the main authenticated screens. Route groups
  in parentheses do not appear in the URL / route name.
- Top-level route files: `src/app/onboarding.tsx`, `src/app/login.tsx` — screens
  that live outside the `(app)` stack (onboarding before auth, login for
  credential entry).
- Screen options are set in `_layout.tsx` via `<Stack.Screen name="..."
  options={{ headerShown: false }} />` — each screen is full-screen, managing its
  own header/immersion.
- Non-route code (components, hooks, utils) lives **outside** `src/app/`. A
  folder next to a route file is fine; a `.tsx` file is a screen — name
  non-route files with a `.` prefix or keep them in `features/` / `components/`.

## Navigation APIs

- `Link` and `router` from `expo-router` for imperative navigation;
  `useLocalSearchParams` for screen params.
- Deep links / external links: `Link href` works for internal routes and
  `expo-linking` for out-of-app; `env.ts` derives `SCHEME` from `package.json`
  name, so the scheme is consistent across dev/preview/prod.

## Typed routes

Expo Router generates typed route helpers — use the generated `Href` type for
`router.push` / `Link href` so a typo'd route is a compile error. If the
generated types are stale after adding a route, the TS server usually picks
them up on restart; if not, the route file must exist under `src/app/` before
the types regenerate.

---
Last verified against: `expo-router@~58.0.34`, `react-native@0.88.1`, `bun@1.x`
— 2026-12-07
