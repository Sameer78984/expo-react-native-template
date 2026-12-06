<div align="center">

  <!-- Animated Neon Typing Header -->
  <a href="https://github.com/Sameer78984/expo-react-native-template">
    <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=700&size=28&duration=3000&pause=1000&color=38BDF8&center=true&vCenter=true&multiline=true&repeat=true&width=840&height=110&lines=EXPO+SDK+58+REACT+NATIVE+TEMPLATE;Production-Ready+Mobile+Starter+Kit+%E2%9A%A1" alt="Expo SDK 58 React Native Template" />
  </a>

  <p align="center">
    <img alt="App Icon" src="./assets/icon.png" width="120" style="border-radius: 24px;" />
  </p>

  <p align="center">
    <strong>A modern, batteries-included Expo SDK 58 & React Native 0.88 starter template built for speed, strict type safety, and seamless developer experience — powered by Bun, Uniwind (Tailwind CSS v4), Expo Router, TanStack Query, Zustand, and MMKV.</strong>
  </p>

  <!-- Dynamic & Tech Stack Badges -->
  <p align="center">
    <img src="https://img.shields.io/github/package-json/dependency-version/Sameer78984/expo-react-native-template/expo?style=for-the-badge&label=Expo&color=000020&logo=expo&logoColor=white" alt="Expo Version" />
    <img src="https://img.shields.io/github/package-json/dependency-version/Sameer78984/expo-react-native-template/react-native?style=for-the-badge&label=React_Native&color=0B1120&logo=react&logoColor=38BDF8" alt="React Native Version" />
    <img src="https://img.shields.io/badge/Bun-Runtime-0B1120?style=for-the-badge&logo=bun&logoColor=FBF0DF" alt="Bun" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4_(Uniwind)-0B1120?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8" alt="Uniwind" />
    <img src="https://img.shields.io/badge/TypeScript-6.0-0B1120?style=for-the-badge&logo=typescript&logoColor=3178C6" alt="TypeScript" />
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

  <!-- Animated Gradient Divider -->
  <img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%" />

</div>

> Welcome to my personal Expo / React Native Starter Kit — upgraded to **Expo SDK 58**, **React Native 0.88**, and **Bun** for zero-friction mobile app development.

## ⚡ Quick Scaffold

Create a brand-new project directly from this template in seconds:

```bash
bunx create-expo-app@latest my-app --template [https://github.com/Sameer78984/expo-react-native-template](https://github.com/Sameer78984/expo-react-native-template)
cd my-app
bun install
```

> **Note:** Because this template ships with native C++/Nitro modules (`react-native-mmkv`, `react-native-nitro-modules`, `react-native-keyboard-controller`), it runs using a **local Development Build** (`expo-dev-client`) rather than standard Expo Go.

---

## 🚀 Motivation

My goal with creating and refining this starter kit was to eliminate the repetitive setup overhead of launching new React Native apps. Instead of spending days wiring up navigation, Tailwind CSS v4, environment validation, state persistence, and native build configs from scratch, I wanted a battle-tested foundation that lets me jump straight into building core product features.

Having a unified, opinionated architecture across my projects keeps code quality consistent, speeds up context switching, and makes scaling or maintaining apps dramatically easier over time.

---

## ✍️ My Philosophy

When putting this starter kit together, I focused on four core principles:

- **🚀 Production-Ready Out of the Box**: Every piece — from build-time `.env` validation to multi-environment app icon badges — is configured for real-world deployment, not just toy demos.
- **⚡ Blazing-Fast Developer Experience**: Powered by **Bun**, typed routes, path aliases, automated Git hooks, and strict TypeScript/ESLint rules so feedback loops stay instantaneous.
- **🧩 Clean & Modular Architecture**: Clear separation between API layers, UI primitives, state stores, and screens keeps the codebase predictable and easy to navigate.
- **💪 Well-Maintained Modern Libraries**: Every dependency is vetted for **React Native New Architecture** compatibility and long-term ecosystem support.

---

## ⭐ Key Features

- ✅ **Expo SDK 58 + Custom Dev Client**: Full access to the latest Expo ecosystem and native code via Continuous Native Generation (CNG).
- 🎉 **TypeScript 6.0**: Strict static typing across components, API responses, environment variables, and navigation routes.
- 💅 **Uniwind + Tailwind CSS v4**: Modern utility-first styling with `tailwind-variants` and `tailwind-merge` for clean component APIs.
- ⚙️ **Multi-Environment Support**: Isolated `development`, `preview`, and `production` configurations with automatic visual icon badges (`app-icon-badge`).
- 🦊 **Husky & Lint-Staged**: Automated pre-commit hooks running ESLint, Tailwind class sorting, and TypeScript checks.
- 💡 **Clean Folder Structure & Path Aliases**: Predictable `src/` layout with absolute imports for effortless navigation.
- ☂️ **Expo Router (Typed Routes)**: File-based routing with full compile-time route autocomplete.
- 💫 **Auth & Fast Storage**: State management with **Zustand v5** backed by synchronous C++/JSI persistence via **React Native MMKV v4**.
- 🔥 **Server State & Networking**: **TanStack Query v5**, `react-query-kit`, and **Axios** pre-wired for caching, mutations, and retries.
- 🧵 **Schema-Driven Forms**: **TanStack Form** paired with **Zod v4** and smooth native keyboard handling (`react-native-keyboard-controller`).
- 🎯 **Localization (i18n)**: Multi-language setup with **i18next**, `react-i18next`, `expo-localization`, and automated translation linting.
- 🧪 **Unit & E2E Testing**: Pre-configured **Jest 30**, **React Native Testing Library**, and **Maestro** E2E flows.

---

## 🤔 Is This Starter For You?

**Yes!** Whether you are shipping solo or collaborating on a team, this template adapts to how you build:

1. **For Solo Builders & Indie Hackers:** Skip boilerplate setup and go from idea to a working native dev build in minutes.
2. **For Experienced React Native Devs:** Get a clean, New-Architecture-ready setup with MMKV, FlashList v2, Reanimated v4, and TanStack Query already wired together.
3. **For Beginners & Learners:** Explore real-world patterns for folder structure, typed routing, localization, and form validation.
4. **For AI-Assisted Coding (Cursor / Claude / Copilot / Gemini):** A strict TypeScript + ESLint + Zod structure gives AI coding assistants clear guardrails so generated code fits cleanly into your architecture.

---

## 📱 Why Expo (CNG) Instead of Bare React Native CLI?

I rely on Expo as my primary framework because **Continuous Native Generation (CNG)** lets you treat `android/` and `ios/` as reproducible build artifacts driven by `app.config.ts`, rather than manually maintaining fragile native project files.

Even the React Native core team officially recommends starting new projects with a framework like Expo:

> *"As of today, the only recommended community framework for React Native is Expo. Folks at Expo have been investing in the React Native ecosystem since the early days of React Native and as of today, we believe the developer experience offered by Expo is best in class."* — **React Native Core Team**

---

## 💎 Libraries Included

| Category | Packages |
| :--- | :--- |
| **Core & Routing** | [Expo SDK 58](https://docs.expo.dev/), [Expo Router](https://docs.expo.dev/router/introduction/), [Expo Image](https://docs.expo.dev/versions/latest/sdk/image/), [Expo Localization](https://docs.expo.dev/versions/latest/sdk/localization/) |
| **Styling & Animation** | [Uniwind (Tailwind CSS v4)](https://uniwind.dev/), [Tailwind Variants](https://www.tailwind-variants.org/), [Reanimated v4](https://docs.swmansion.com/react-native-reanimated/), [Gesture Handler v3](https://docs.swmansion.com/react-native-gesture-handler/), [Moti](https://moti.fyi/), [React Native SVG](https://github.com/software-mansion/react-native-svg) |
| **Data & State** | [TanStack Query v5](https://tanstack.com/query/latest), [Axios](https://axios-http.com/), [Zustand v5](https://github.com/pmndrs/zustand), [React Native MMKV v4](https://github.com/mrousavy/react-native-mmkv), [Nitro Modules](https://nitro.margelo.com/) |
| **Forms & Validation** | [TanStack Form](https://tanstack.com/form/latest), [Zod v4](https://zod.dev/), [React Native Keyboard Controller](https://github.com/kirillzyusko/react-native-keyboard-controller) |
| **UI & Performance** | [Shopify FlashList v2](https://github.com/Shopify/flash-list), [Gorhom Bottom Sheet v5](https://gorhom.dev/react-native-bottom-sheet/), [Safe Area Context](https://github.com/th3rdwave/react-native-safe-area-context), [React Error Boundary](https://github.com/bvaughn/react-error-boundary) |
| **Localization & Testing** | [i18next](https://www.i18next.com/), [Jest 30](https://jestjs.io/), [React Native Testing Library](https://testing-library.com/), [Maestro](https://maestro.mobile.dev/) |

---

## 🧑‍💻 Stay Up to Date & Contribute

I actively maintain and refine this template as the Expo and React Native ecosystems evolve.

- 🌟 **Star the repository** to bookmark it and track new SDK upgrades.
- 🐛 **Found a bug or have a suggestion?** Feel free to open an [Issue](https://github.com/Sameer78984/expo-react-native-template/issues) or submit a Pull Request — contributions and improvements are always welcome!

---

## 🙏 Acknowledgments & License

Originally inspired by the architecture of the [Obytes React Native Template](https://github.com/obytes/react-native-template-obytes), customized and upgraded by **Sameer Amjad** for **Expo SDK 58**, **Uniwind**, and **Bun**.

This project is **MIT** licensed.

<div align="center">

  <img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%" />

  <p>
    Built & maintained by <a href="https://github.com/Sameer78984"><strong>Sameer Amjad</strong></a> • <a href="https://sameer-swe.dev">sameer-swe.dev</a>
  </p>

</div>
