<div align="center">

  <a href="#">
    <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=700&size=24&duration=3000&pause=1000&color=38BDF8&center=true&vCenter=true&lines=EXPO+SDK+58+MOBILE+APP;Built+with+React+Native+%26+TypeScript+%E2%9A%A1" alt="Mobile App Header" />
  </a>

  <p>
    <img alt="App Logo" src="./assets/icon.png" width="120px" style="border-radius: 22px;" />
  </p>

  <p>
    <img src="https://img.shields.io/badge/Expo-SDK_58-000020?style=flat-square&logo=expo&logoColor=white" alt="Expo SDK 58" />
    <img src="https://img.shields.io/badge/React_Native-0.88-0B1120?style=flat-square&logo=react&logoColor=38BDF8" alt="React Native 0.88" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4_(Uniwind)-0B1120?style=flat-square&logo=tailwindcss&logoColor=38BDF8" alt="Uniwind" />
    <img src="https://img.shields.io/badge/Bun-Powered-0B1120?style=flat-square&logo=bun&logoColor=FBF0DF" alt="Bun" />
  </p>

  <img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%" />

</div>

> Scaffolded from [Sameer78984/expo-react-native-template](https://github.com/Sameer78984/expo-react-native-template) (based on the Obytes architecture).

## 📋 Requirements

- [React Native Development Environment](https://reactnative.dev/docs/environment-setup) (Android Studio / Xcode)
- [Bun](https://bun.sh/) (`>= 1.2`) & [Node.js LTS](https://nodejs.org/)
- [Git](https://git-scm.com/)
- [Watchman](https://facebook.github.io/watchman/docs/install#buildinstall) *(macOS / Linux only)*
- [Cursor](https://www.cursor.com/) or [VS Code](https://code.visualstudio.com/) — install the recommended extensions in `.vscode/extensions.json`

---

## 🚀 Quick Start

1. **Install dependencies:**
   ```bash
   bun install
   ```

2. **Set up your local environment variables:**
   ```bash
   cp .env.example .env.development
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env.development`)*

3. **Generate native folders & run the Development Build:**
   ```bash
   # Run on Android
   bunx expo prebuild --platform android --clean
   bun android

   # Run on iOS (macOS only)
   bunx expo prebuild --platform ios --clean
   bun ios
   ```

4. **Start Metro for subsequent sessions** (once the dev client is installed on your device/emulator):
   ```bash
   bunx expo start --dev-client --clear
   ```

---

## 📂 Project Structure

```text
├── assets/               # App icons, adaptive icons, and splash screens
├── src/
│   ├── api/              # Axios client, TanStack Query hooks & query keys
│   ├── app/              # Expo Router file-based screens & layouts
│   ├── components/       # Reusable UI primitives & themed components
│   ├── lib/              # MMKV storage, auth store, i18n & helpers
│   ├── translations/     # JSON localization files
│   └── types/            # Shared TypeScript interfaces & types
├── app.config.ts         # Dynamic Expo config (CNG) & environment badges
├── env.js                # Zod-validated environment schema loader
└── global.css            # Uniwind / Tailwind CSS v4 entry file
```

---

## 🧪 Useful Scripts

| Command | Description |
| :--- | :--- |
| `bun start` | Start the Metro development server |
| `bun android` / `bun ios` | Compile and run the native development build |
| `bun run start:preview` | Start Metro with `.env.preview` variables |
| `bun run lint` | Run ESLint across the project |
| `bun run lint:fix` | Auto-fix ESLint and Tailwind class order issues |
| `bun run type-check` | Run TypeScript (`tsc --noEmit`) verification |
| `bun run test` | Run Jest unit tests |
| `bun run check-all` | Run lint, type-check, translation validation, and tests |
| `bun run doctor` | Check Expo SDK 58 configuration and dependency health |

---

## ✍️ Architecture & Documentation Guides

- [Expo Router Documentation](https://docs.expo.dev/router/introduction/)
- [Uniwind (Tailwind CSS v4) Docs](https://uniwind.dev/)
- [Project Structure & Conventions](https://starter.obytes.com/getting-started/project-structure)
- [Environment Variables & Config](https://starter.obytes.com/getting-started/environment-vars-config)
- [UI & Theming](https://starter.obytes.com/ui-and-theme/ui-theming)
- [Forms & Validation](https://starter.obytes.com/ui-and-theme/Forms)
- [Data Fetching with TanStack Query](https://starter.obytes.com/guides/data-fetching)
