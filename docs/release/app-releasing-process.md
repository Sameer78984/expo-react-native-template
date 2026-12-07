# App Releasing Process

> **Load when:** bumping the version, tagging, running `eas build`/`eas
> submit`, or doing an OTA update.

TL;DR: bump version → tag → `eas build --profile production` → store review →
`eas submit` → ship; JS-only follow-ups go through `eas update` (OTA).

## Steps

1. **Bump.** `package.json` `version` (and the native `versionCode` /
   `CFBundleVersion` in `app.config.ts` if they aren't derived). Commit with
   `chore(release): …` — commitlint enforces conventional format.
2. **Tag.** `git tag v<major>.<minor>.<patch>` and push the tag.
3. **Build.** `bun run build:production:ios` and
   `bun run build:production:android`. Watch the EAS job; grab the build
   artifacts.
4. **Test.** Install on a real device (not just a simulator) — icon badge,
   deep links, push, background modes all need device checks.
5. **Submit.** `bunx eas-cli submit --profile production --platform <ios|android>`.
   Store review time is the long pole; submit early.
6. **Release.** Approve rollout (staged / phased as configured in the stores).
7. **OTA follow-ups.** Post-release JS fixes: `bunx eas-cli update` — no
   store review needed. Native code changes: back to step 1 with a patch
   version.

## Automation hooks (template)

- `np --no-publish --no-cleanup` (the `app-release` script) is wired for the
  store-metadata bump flow, not npm publishing — this app is not published
  to npm. Don't "fix" it.
- `husky` + `lint-staged` run on commit; `commitlint` (via
  `@commitlint/config-conventional`) gates commit messages.

## What NOT to do

- **Never put AI attribution in commit messages or PRs.** No
  `Co-Authored-By: Claude`, no bot/assistant signatures, no "generated with …"
  footers. This project is hard-ruled in `AGENTS.md` (Rules): commits are
  authored by the human developer only.
- Don't run `npm publish` / `bun publish` — `package.json` is
  `"private": true` and the app ships through the stores, not a package
  registry.
- Don't skip the device check (step 4) — the hybrid storage (MMKV) and
  keyboard-controller behaviors only exist in native builds; a simulator
  pass does not cover Expo Go mode, and `bun start` (Expo Go) does not
  cover the native path. Test both.

---
Last verified against: `expo@^58.0.0`, `np@^10.3.0`, `bun@1.x` — 2026-12-07
