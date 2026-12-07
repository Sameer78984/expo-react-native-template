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

- **Expo Go mode** (`bun start`): zero native compilation. `src/lib/runtime.ts` (`isExpoGo`)
  makes storage fall back to `AsyncStorage` and keyboard handling fall back to standard
  `ScrollView` / `KeyboardProvider`-less render inside Expo Go 58.
- **Native dev client / production** (`bun android`, `bun ios`, `bun run start:dev`):
  compiles the native binary with C++/Nitro **MMKV**, **react-native-keyboard-controller**,
  and multi-environment app icon badges.

Key files:
- `src/lib/runtime.ts` — `isExpoGo` detection.
- `src/lib/storage.tsx` — hybrid storage (MMKV in native, in-memory Map + AsyncStorage in Expo Go).
- `src/app/_layout.tsx` — conditional `KeyboardProvider` mount.
- `src/components/ui/keyboard-aware-scroll-view.tsx` — `KeyboardAwareScrollView` with `ScrollView` fallback.

## What: Project Structure

```
src/
├── app/              # Expo Router file-based routes (add new routes here)
├── features/         # Feature modules - auth, feed, settings are EXAMPLES
├── components/ui/    # Pre-built UI components (button, input, modal, etc.)
├── lib/              # runtime.ts, storage.tsx, api, auth, i18n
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
bun run start:dev       # Metro for a custom dev-client build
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
- **Storage**: use `src/lib/storage.tsx` (hybrid MMKV/AsyncStorage) — call `storage` / `getItem` / `setItem`, never AsyncStorage or MMKV directly
- **Keyboard UI**: use `KeyboardAwareScrollView` from `@/components/ui/keyboard-aware-scroll-view`, not the native component directly
- **Imports**: always use the `@/` prefix, never relative imports

## How: Essential Rules

- ✅ **DO** use absolute imports: `@/components/ui/button`
- ✅ **DO** follow feature-based structure: `src/features/[name]/`
- ✅ **DO** use TanStack Form for forms (not react-hook-form)
- ✅ **DO** use hybrid storage via `src/lib/storage.tsx` (never import AsyncStorage/MMKV directly)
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
