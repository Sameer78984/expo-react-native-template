<div align="center">

  <!-- Animated typing banner -->
  <a href="https://github.com/Sameer78984/expo-react-native-template">
    <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=700&size=24&duration=3000&pause=1000&color=38BDF8&center=true&vCenter=true&lines=EXPO+SDK+58+MOBILE+APP;Built+with+React+Native+%26+TypeScript+%E2%9A%A1" alt="Mobile App Header" />
  </a>

  <p>
    <img alt="App Logo" src="./assets/icon.png" width="120px" style="border-radius: 22px;" />
  </p>

  <p>
    <img src="https://img.shields.io/badge/Expo-SDK_58-000020?style=flat-square&logo=expo&logoColor=white" alt="Expo SDK 58" />
    <img src="https://img.shields.io/badge/React_Native-0.88.1-0B1120?style=flat-square&logo=react&logoColor=38BDF8" alt="React Native 0.88.1" />
    <img src="https://img.shields.io/badge/React-19.3.0-0B1120?style=flat-square&logo=react&logoColor=38BDF8" alt="React 19.3" />
    <img src="https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 6.0" />
    <img src="https://img.shields.io/badge/Uniwind-Tailwind_CSS_v4-0B1120?style=flat-square&logo=tailwindcss&logoColor=38BDF8" alt="Uniwind (Tailwind CSS v4)" />
    <img src="https://img.shields.io/badge/Bun-Powered-FBF0DF?style=flat-square&logo=bun&logoColor=0B1120" alt="Bun" />
  </p>

  <!-- Divider -->
  <img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" alt="Section divider" width="100%" />

</div>

> A modern Expo SDK 58 / React Native 0.88 app built with Bun, Uniwind (Tailwind CSS v4),
> Expo Router, TanStack Query, Zustand, and a hybrid Expo Go ⇄ native runtime model.
> Scaffolded from [Sameer78984/expo-react-native-template](https://github.com/Sameer78984/expo-react-native-template).

## 📋 Requirements

- [React Native Development Environment](https://reactnative.dev/docs/environment-setup) (Android Studio / Xcode)
- [Bun](https://bun.sh/) (`>= 1.2`)
- [Git](https://git-scm.com/)
- [Watchman](https://facebook.github.io/watchman/docs/install#buildinstall) *(macOS / Linux only)*
- [Cursor](https://www.cursor.com/) or [VS Code](https://code.visualstudio.com/) — install the recommended extensions in `.vscode/extensions.json`

---

## 🔄 Hybrid Execution Model

This app runs in **two modes** from the same codebase:

- **Instant Expo Go Mode (`bun start`):** zero native compilation. Automatically falls back
  to `AsyncStorage` and standard `ScrollView` inside Expo Go 58.
- **Full Native Dev Client Mode (`bun android` / `bun ios` / `bun run start:dev`):** compiles
  the native binary with C++/Nitro **MMKV** persistence, **react-native-keyboard-controller**,
  and multi-environment app icon badges.

The runtime switch is automatic — `src/lib/runtime.ts` (`isExpoGo`) decides which storage
backend and keyboard provider to use at boot. No app code changes between modes.

---

## 🚀 Quick Start

1. **Install dependencies**
   ```bash
   bun install
   ```

2. **Set up your local environment variables**
   ```bash
   cp .env.example .env.development
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env.development`)*

3. **Run it**

   - **Instant Expo Go (no native build):**
     ```bash
     bun start
     ```
   - **Full native dev client (MMKV + keyboard-controller + icon badges):**
     ```bash
     # Android
     bun android
     # iOS (macOS only)
     bun ios
     ```

4. **Start Metro for subsequent sessions** (once the dev client is installed):
   ```bash
   bun run start:dev
   ```

---

## 🧩 Dynamic Scaffolding & Configuration

`env.ts` + `app.config.ts` derive the app's identity from `package.json`:

- **Name** — the `package.json` name, title-cased per dash-separated segment.
- **Scheme** — the sanitized (lowercase, non-alphanumeric stripped) name.
- **Bundle ID / Package** — `com.sameer.<sanitized-name>` with `.development` / `.preview`
  suffixes per environment (bare ID for production).

Override any value by editing `.env.<APP_ENV>` (validated by Zod in `env.ts`).

### `.env` reference

| Variable | Purpose |
| :--- | :--- |
| `EXPO_PUBLIC_APP_ENV` | `development` / `preview` / `production` |
| `EXPO_PUBLIC_API_URL` | Base API URL (required, validated as a URL) |
| `EXPO_PUBLIC_ASSOCIATED_DOMAIN` | Universal Links / associated domains |
| `EXPO_PUBLIC_VAR_NUMBER` / `EXPO_PUBLIC_VAR_BOOL` | Example typed env vars |
| `APP_BUILD_ONLY_VAR` | Build-time only — **never** bundled into JS |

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
└── eas.json              # EAS build profiles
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
| `bun run prebuild` | Regenerate `android/` & `ios/` native folders |
| `bun run lint` | Run ESLint across the project |
| `bun run lint:fix` | Auto-fix ESLint & Tailwind class-order issues |
| `bun run type-check` | Run `tsc --noEmit` TypeScript validation |
| `bun run test` | Run Jest unit tests |
| `bun run check-all` | lint + type-check + translation lint + tests |
| `bun run doctor` | Run `expo-doctor` SDK 58 health check |

---

## ✍️ Architecture & Documentation

- [Expo Router Docs](https://docs.expo.dev/router/introduction/)
- [Uniwind (Tailwind CSS v4) Docs](https://uniwind.dev/)
- [React Native MMKV (Nitro) Docs](https://github.com/mrousavy/react-native-mmkv)
- [react-native-keyboard-controller Docs](https://github.com/kirillzyusko/react-native-keyboard-controller)
- [TanStack Query Docs](https://tanstack.com/query/latest)
- [Zustand Docs](https://github.com/pmndrs/zustand)
