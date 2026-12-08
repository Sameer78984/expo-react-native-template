# CLAUDE.md

> This project is a fully-Bun-powered, rebranded Expo SDK 58 / React Native 0.88 starter
> template by [Sameer Amjad](https://github.com/Sameer78984/expo-react-native-template).

## What: Technology Stack

- **Expo SDK 58** with React Native 0.88.1, React 19.3 — managed React Native development
- **TypeScript 6.0** — strict type safety throughout
- **Expo Router** — file-based routing (like Next.js)
- **Uniwind (Tailwind CSS v4)** — utility-first styling for React Native
- **Zustand** — lightweight global state management
- **TanStack Query** — server state and data fetching
- **TanStack Form + Zod** — type-safe form handling and validation
- **MMKV ⇄ AsyncStorage hybrid storage** — encrypted local storage (see below)
- **Jest + React Testing Library** — unit testing
- **Package manager** — project default is **Bun**, but agents must **ask the user first**
  whether to use `bun`, `npm`, or `pnpm`, then record the decision in `AGENTS.md`
  ("Package Manager Log") and use it for all future sessions

## What: Hybrid Execution Model

The app runs in **two modes** from the same codebase (no app-code changes between them):

- **Expo Go mode** (`bun start` / `bun run start:go`): zero native compilation. `src/lib/runtime.ts`
  probes for the Nitro TurboModule (`isNative`) — in Expo Go the probe fails, so storage falls back to
  `AsyncStorage` and keyboard handling falls back to standard `ScrollView` / `KeyboardProvider`-less render.
- **Native dev client / production** (`bun android`, `bun ios`, `bun run start:native`):
  compiles the native binary with C++/Nitro **MMKV**, **react-native-keyboard-controller**,
  and multi-environment app icon badges. A compiled build missing its native modules fails loudly at boot
  (storage throws) — it never silently downgrades to `AsyncStorage`.

Key files:
- `src/lib/runtime.ts` — runtime detection (capability probe → `isNative` / `isExpoGo` / `isStoreClient`).
- `src/lib/storage/` — hybrid storage adapters: `native.ts` (the only MMKV import, lazy-required) +
  `expo-go.ts` (in-memory Map + AsyncStorage) behind the public API in `index.ts`.
- `src/app/_layout.tsx` — conditional `KeyboardProvider` mount.
- `src/components/ui/keyboard-aware-scroll-view.tsx` — `KeyboardAwareScrollView` with `ScrollView` fallback.

## What: Project Structure

```
src/
├── app/              # Expo Router file-based routes (add new routes here)
├── features/         # Feature modules - auth, feed, settings are EXAMPLES
├── components/ui/    # Pre-built UI components (button, input, modal, etc.)
├── lib/              # runtime.ts, storage/ (native + expo-go adapters), api, auth, i18n
├── translations/     # i18n files (en.json, ar.json - add more languages)
└── global.css        # TailwindCSS / Uniwind configuration

Root Files:
├── env.ts            # Zod-validated env schema; derives NAME/SCHEME/BUNDLE_ID/PACKAGE from package.json
├── app.config.ts     # Dynamic Expo config (CNG) & environment icon badges
├── .env.example      # Environment variable template
├── eas.json          # EAS build profiles
└── README-project.md # Docs inherited by scaffolded apps
```

## How: Development Workflow

This project uses **Bun** exclusively. Use `bun` / `bunx` — never `npm`, `yarn`, or `pnpm`,
and never run `npm audit fix --force`.

**Essential Commands:**
```bash
bun start               # Expo Go mode (fast prototyping)
bun run start:go        # alias: force the Expo Go QR flow
bun run start:dev       # Metro for a custom dev-client build
bun run start:native    # alias for start:dev
bun android             # Compile & run native Android dev build
bun ios                 # Compile & run native iOS dev build
bun run lint            # ESLint check
bun run type-check      # TypeScript validation
bun run test            # Run Jest tests
bun run check-all       # All quality checks
```

**Environment-Specific:**
```bash
bun run start:preview               # Preview environment
bun run ios:production              # Production iOS
bun run build:production:ios        # EAS production build
```

## How: Key Patterns

- **Create features**: new folder in `src/features/[your-feature]/` with screens, components, API hooks
- **Add routes**: create files in `src/app/` (file-based routing)
- **Forms**: use TanStack Form + Zod (see `src/features/auth/components/login-form.tsx`)
- **Data fetching**: use TanStack Query (see `src/features/feed/api.ts`)
- **Global state**: use Zustand (see `src/features/auth/use-auth-store.tsx`)
- **Styling**: Uniwind/Tailwind classes (see `src/components/ui/button.tsx`)
- **Storage**: use `src/lib/storage/` (public API in `src/lib/storage/index.ts`; hybrid MMKV/AsyncStorage) — call `storage` / `getItem` / `setItem`, never AsyncStorage or MMKV directly
- **Keyboard UI**: use `KeyboardAwareScrollView` from `@/components/ui/keyboard-aware-scroll-view`, not the native component directly
- **Imports**: always use the `@/` prefix, never relative imports

## How: Essential Rules

- ✅ **DO** use absolute imports: `@/components/ui/button`
- ✅ **DO** follow feature-based structure: `src/features/[name]/`
- ✅ **DO** use TanStack Form for forms (not react-hook-form)
- ✅ **DO** use hybrid storage via `src/lib/storage/` (never import AsyncStorage/MMKV directly)
- ✅ **DO** use EAS Build for production: `bun run build:production:ios`
- ✅ **DO** prefix env vars with `EXPO_PUBLIC_*` for app access
- ✅ **DO** keep commits and PRs authored by the human developer only — never add
  `Co-Authored-By: Claude` (or any AI/assistant) trailers or "generated with …"
  footers
- ✅ **DO** use `bun`/`bunx` exclusively for package management
- ✅ **DO** ask the user first whether to use `bun`, `npm`, or `pnpm` in a
  fresh session, then log the decision in `AGENTS.md` (Package Manager Log) and
  reuse it for that session
- ✅ **DO** keep `docs/` 1:1 with the code: any new pattern, feature folder,
  env var, or EAS profile ships with a doc update in the same commit
- ✅ **DO** pull docs on demand — match your task to a row in the **Docs
  router** in `AGENTS.md` and read only the 1–2 files it points to (never the
  whole `docs/` tree), so a future agent can take over without re-deriving the
  design or wasting context
- ❌ **DO NOT** modify `android/` or `ios/` directly (use Expo config plugins)
- ❌ **DO NOT** use `npm`, `yarn`, or `pnpm` without first asking the user
