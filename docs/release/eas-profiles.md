# EAS Profiles

> **Load when:** configuring an EAS build/prebuild, the icon badge, an
> environment profile, or choosing a `--profile`.

TL;DR: three profiles in `eas.json` — development, preview, production.
Pick the profile that matches `EXPO_PUBLIC_APP_ENV`; the icon badge in
`app.config.ts` follows the same variable, so the app you build looks the
way the env says it should.

## Profiles

| Profile | Build config | Icon badge | When to use |
|---|---|---|---|
| `development` | debug build, dev client | dev | daily work, `bun android`/`ios` equivalents via cloud |
| `preview` | release-like, internal distribution | preview | QA, stakeholder builds |
| `production` | release, App Store / Play ready | prod (none/clean) | ship it |

Scripts (`package.json`):

```bash
bun run build:development:ios      # eas build --profile development --platform ios
bun run build:preview:android       # eas build --profile preview --platform android
bun run build:production:ios        # eas build --profile production --platform ios
# … same pattern for every profile × platform
```

Each `prebuild:*` script sets `EXPO_PUBLIC_APP_ENV` + `STRICT_ENV_VALIDATION=1`
before running `expo prebuild` locally; EAS builds pick the env from the
profile in `eas.json`.

## Icon badges

`app.config.ts` (CNG) wires the `app-icon-badge` config plugin, which composes
an env-colored badge onto the base icon **at prebuild time**. The badge is a
property of the native binary, not runtime state — a preview build always
shows the preview badge no matter what the device does at runtime.

## EAS CLI in this repo

- Use the logged manager's runner: `bunx eas-cli <command>` for Bun
  (see `AGENTS.md` → Package Manager Log).
- Auth: `eas login` once; builds read the EAS access token.
- OTA updates: `eas update` ships JS-only changes — native changes require a
  full `eas build`.

## Gotchas

- The EAS `development` profile produces a **dev client**, which can attach to
  `bun run start:dev` (Metro) — it is *not* Expo Go.
- Changing `eas.json` or `app.config.ts` invalidates the prebuild; run
  `bunx expo prebuild -c` (clear) when switching envs locally to avoid
  stale native config.

---
Last verified against: `expo@^58.0.0`, `eas-cli (bunx)`, `bun@1.x` —
2026-12-07
