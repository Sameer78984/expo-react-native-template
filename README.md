<div align="center">

  <!-- Animated typing banner -->
  <a href="https://github.com/Sameer78984/expo-react-native-template">
    <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=700&size=28&duration=3000&pause=1000&color=38BDF8&center=true&vCenter=true&multiline=true&repeat=true&width=840&height=110&lines=EXPO+SDK+58+REACT+NATIVE+TEMPLATE;Hybrid+Runtime+%7C+Bun+Powered+%E2%9A%A1" alt="Expo SDK 58 React Native Template" />
  </a>

  <p align="center">
    <strong>A modern, batteries-included Expo SDK 58 &amp; React Native 0.88 starter — built for speed, strict type safety, and a seamless developer experience. Runs instantly in Expo Go <em>and</em> upgrades to full native (C++/Nitro) builds.</strong>
  </p>

  <!-- Tech stack badges -->
  <p align="center">
    <img src="https://img.shields.io/badge/Expo-SDK_58-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo SDK 58" />
    <img src="https://img.shields.io/badge/React_Native-0.88.1-0B1120?style=for-the-badge&logo=react&logoColor=38BDF8" alt="React Native 0.88.1" />
    <img src="https://img.shields.io/badge/React-19.3.0-0B1120?style=for-the-badge&logo=react&logoColor=38BDF8" alt="React 19.3" />
    <img src="https://img.shields.io/badge/TypeScript-6.0-0B1120?style=for-the-badge&logo=typescript&logoColor=3178C6" alt="TypeScript 6.0" />
    <img src="https://img.shields.io/badge/Uniwind-Tailwind_CSS_v4-0B1120?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8" alt="Uniwind (Tailwind CSS v4)" />
    <img src="https://img.shields.io/badge/Bun-Powered-FBF0DF?style=for-the-badge&logo=bun&logoColor=0B1120" alt="Bun" />
  </p>

  <p align="center">
    <a href="https://github.com/Sameer78984/expo-react-native-template/stargazers">
      <img src="https://img.shields.io/github/stars/Sameer78984/expo-react-native-template?style=flat-square&color=38BDF8&labelColor=0F172A" alt="GitHub Stars" />
    </a>
    <a href="https://github.com/Sameer78984/expo-react-native-template/network/members">
      <img src="https://img.shields.io/github/forks/Sameer78984/expo-react-native-template?style=flat-square&color=818CF8&labelColor=0F172A" alt="GitHub Forks" />
    </a>
    <a href="https://github.com/Sameer78984/expo-react-native-template/commits/main">
      <img src="https://img.shields.io/github/commit-activity/m/Sameer78984/expo-react-native-template?style=flat-square&color=34D399&labelColor=0F172A" alt="Commit Activity" />
    </a>
    <a href="https://github.com/Sameer78984/expo-react-native-template/issues">
      <img src="https://img.shields.io/github/issues/Sameer78984/expo-react-native-template?style=flat-square&color=F43F5E&labelColor=0F172A" alt="GitHub Issues" />
    </a>
  </p>

  <!-- Divider -->
  <img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" alt="Section divider" width="100%" />

</div>

> A production-ready Expo / React Native starter kit, rebranded and maintained by
> [Sameer Amjad](https://github.com/Sameer78984) · [sameer-swe.dev](https://sameer-swe.dev).

## ⚡ Quick Scaffold

Create a brand-new project from this template in seconds:

```bash
bunx create-expo-app@latest my-app --template https://github.com/Sameer78984/expo-react-native-template
cd my-app
bun install
```

The app name, slug, URL scheme, and `com.sameer.<appname>` bundle/package IDs are all
**derived automatically from `package.json`** — no manual editing required. See
[Dynamic Scaffolding](#-dynamic-scaffolding--configuration) below.

---

## 🔄 The Hybrid Execution Model

This is what makes the template unique: **one codebase, two runtimes.** You can prototype
instantly in Expo Go and ship a fully-compiled native binary — without changing a single
line of app code.

| Mode | Command | What's active | Native compilation |
| :--- | :--- | :--- | :--- |
| **Instant Expo Go Mode** | `bun start` | `AsyncStorage` + standard `ScrollView` fallbacks | None — runs in the Expo Go 58 app |
| **Full Native Dev Client** | `bun android` / `bun run start:dev` | C++/Nitro **MMKV**, **react-native-keyboard-controller**, multi-env icon badges | Yes — local `expo prebuild` / `eas build` |

**How it works**

- `src/lib/runtime.ts` exposes `isExpoGo`, detected via
  `Constants.executionEnvironment === ExecutionEnvironment.StoreClient`.
- `src/lib/storage.tsx` is **hybrid**: in Expo Go it uses an in-memory `Map` hydrated from
  `@react-native-async-storage/async-storage` (mirroring writes/deletes asynchronously while
  keeping the synchronous MMKV-style `getString` / `set` / `remove` API). In native builds it
  lazily loads `react-native-mmkv` (`require('react-native-mmkv').createMMKV()`), so the
  Nitro/C++ JSI module is **never evaluated inside Expo Go** where it isn't available.
- `src/app/_layout.tsx` conditionally mounts `KeyboardProvider` — using `React.Fragment` in
  Expo Go and `react-native-keyboard-controller` in native builds.
- `src/components/ui/keyboard-aware-scroll-view.tsx` wraps `KeyboardAwareScrollView` and falls
  back to React Native's standard `ScrollView` when `isExpoGo` is `true`.

Because of this design, you can start coding immediately in Expo Go, then compile the same
project to a native dev client (or production build) to unlock full C++/Nitro performance —
the exported storage API stays 100% identical either way.

---

## 🚀 Quick Start (existing clone)

1. **Install dependencies**
   ```bash
   bun install
   ```

2. **Set up local environment variables**
   ```bash
   cp .env.example .env.development
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env.development`)*

3. **Option A — Instant Expo Go mode (zero native compilation)**
   ```bash
   bun start
   ```
   Scan the QR code with the Expo Go 58 app to run right away.

4. **Option B — Full native dev client (MMKV + keyboard-controller + icon badges)**
   ```bash
   # Android
   bun android
   # iOS (macOS only)
   bun ios
   ```
   For subsequent sessions once the dev client is installed on your device:
   ```bash
   bun run start:dev
   ```

---

## 🧑‍🌱 Multi-Environment Workflows

Isolated `development`, `preview`, and `production` configurations, with automatic visual
app-icon badges (via `app-icon-badge`) on every non-production build.

```bash
# Development (default)
bun start

# Preview
bun run start:preview
bun run android:preview   # or: bun run ios:preview

# Production
bun run start:production
bun run android:production # or: bun run ios:production

# EAS builds
bun run build:development:ios
bun run build:preview:android
bun run build:production:ios
```

---

## 🧩 Dynamic Scaffolding & Configuration

`env.ts` + `app.config.ts` derive every app identity from `package.json`:

- **`NAME`** — the `package.json` name, title-cased per dash-separated segment.
- **`SCHEME`** — the sanitized (lowercase, non-alphanumeric stripped) name; `preview` appends `.preview`.
- **`BUNDLE_ID` / `PACKAGE`** — `com.sameer.<sanitized-name>` with per-environment suffixes
  (`.development`, `.preview`), and the bare ID for production.

So running the scaffold above with `my-app` yields `com.sameer.myapp`, scheme `myapp`, etc.
You can still override any value by editing `.env.<APP_ENV>` (validated by Zod in `env.ts`).

### `.env` reference

| Variable | Purpose |
| :--- | :--- |
| `EXPO_PUBLIC_APP_ENV` | `development` / `preview` / `production` |
| `EXPO_PUBLIC_API_URL` | Base API URL (required, validated as a URL) |
| `EXPO_PUBLIC_ASSOCIATED_DOMAIN` | Universal Links / associated domains |
| `EXPO_PUBLIC_VAR_NUMBER` / `EXPO_PUBLIC_VAR_BOOL` | Example typed env vars |
| `APP_BUILD_ONLY_VAR` | Build-time only — **never** bundled into JS |

Any `EXPO_PUBLIC_*` variable is exposed to the app bundle; anything else is build-time only.

---

## 📂 Project Structure

```text
├── assets/               # App icons, adaptive icons, splash screens
├── src/
│   ├── app/              # Expo Router file-based screens & layouts
│   │   └── _layout.tsx   # Root providers — hybrid KeyboardProvider guard
│   ├── features/         # Feature modules — auth, feed, settings, onboarding
│   ├── components/ui/    # Reusable UI primitives + keyboard-aware fallbacks
│   ├── lib/
│   │   ├── runtime.ts    # isExpoGo detection (Expo Go vs. native dev client)
│   │   ├── storage.tsx   # Hybrid MMKV ⇄ AsyncStorage storage
│   │   ├── i18n/         # i18next setup, language switching
│   │   └── api/          # Axios client, TanStack Query helpers
│   └── translations/     # JSON localization files (en, ar — add more)
├── app.config.ts         # Dynamic Expo config (CNG) & environment icon badges
├── env.ts                # Zod-validated env schema, dynamic identity
├── .env.example          # Environment variable template
├── eas.json              # EAS build profiles
└── .maestro/             # Maestro E2E flows
```

---

## 🧪 Useful Scripts

| Command | Description |
| :--- | :--- |
| `bun start` | Start in **Expo Go** mode (fast prototyping) |
| `bun run start:dev` | Start Metro for a **custom dev client** build |
| `bun android` / `bun ios` | Compile & run the native development build |
| `bun run start:preview` | Start with `preview` env vars |
| `bun run start:production` | Start with `production` env vars |
| `bun run lint` | Run ESLint across the project |
| `bun run lint:fix` | Auto-fix ESLint & Tailwind class-order issues |
| `bun run type-check` | Run `tsc --noEmit` TypeScript validation |
| `bun run test` | Run Jest unit tests |
| `bun run check-all` | lint + type-check + translation lint + tests |
| `bun run doctor` | Run `expo-doctor` SDK 58 health check |
| `bun run e2e-test` | Run Maestro E2E tests |

---

## ✍️ Architecture & Documentation

- [Expo Router Docs](https://docs.expo.dev/router/introduction/)
- [Uniwind (Tailwind CSS v4) Docs](https://uniwind.dev/)
- [React Native MMKV (Nitro) Docs](https://github.com/mrousavy/react-native-mmkv)
- [react-native-keyboard-controller Docs](https://github.com/kirillzyusko/react-native-keyboard-controller)
- [TanStack Query Docs](https://tanstack.com/query/latest)
- [Zustand Docs](https://github.com/pmndrs/zustand)

---

## 🤔 Is This Starter For You?

- **Solo builders & indie hackers:** skip boilerplate — go from idea to working app in minutes.
- **Experienced RN devs:** a clean New-Architecture setup with MMKV, FlashList v2, Reanimated v4, and TanStack Query pre-wired.
- **Learners:** real-world patterns for folder structure, typed routing, hybrid runtimes, and form validation.
- **AI-assisted coding (Cursor / Claude / Copilot / Gemini):** strict TypeScript + ESLint + Zod gives assistants clear guardrails.

---

## 🤔 Why Expo (CNG) Instead of Bare CLI?

Expo's **Continuous Native Generation (CNG)** lets you treat `android/` and `ios/` as
reproducible build artifacts driven by `app.config.ts`, rather than manually maintaining
fragile native files. The React Native core team recommends starting with a framework like Expo.

---

## 🧑‍💻 Stay Up to Date & Contribute

I actively maintain this template as the Expo and React Native ecosystems evolve.

- 🌟 **Star** the repo to track SDK upgrades.
- 🐛 **Found a bug or have an idea?** Open an [issue](https://github.com/Sameer78984/expo-react-native-template/issues) or submit a PR — contributions are always welcome!

---

## 🙏 Acknowledgments & License

Originally inspired by the architecture of the [Obytes React Native Template](https://github.com/obytes/react-native-template-obytes), rebranded and upgraded by **Sameer** for **Expo SDK 58**, **Uniwind**, a hybrid Expo Go ⇄ native runtime model, and **Bun**.

This project is **MIT** licensed.

<div align="center">

  <img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" alt="Footer divider" width="100%" />

  <p>
    Built &amp; maintained by <a href="https://github.com/Sameer78984"><strong>Sameer</strong></a> • <a href="https://sameer-swe.dev">sameer-swe.dev</a>
  </p>

</div>
