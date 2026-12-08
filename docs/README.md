# docs/

> **Load when:** you need to understand the *structure* of this docs folder, or
> you're adding/renaming a doc. For a specific task, use the **Docs router** in
> `AGENTS.md` instead of reading this.

TL;DR: this folder is where every non-obvious thing about this codebase is
written down, and it is **pulled on demand** — an agent opens only the 1–2
files its task needs, never the whole tree. Code and docs must stay **1:1**.

## How an agent uses this folder (pull-on-demand)

1. Open `AGENTS.md` → **Docs router** table.
2. Match your task to one or two rows; read *only* those files.
3. Each doc starts with a `> **Load when: …**` line — read it to confirm you
   opened the right file; if it doesn't match, the router sent you astray, go
   back and re-pick (or open `docs/architecture/overview.md` to re-orient).
4. Don't "also open the siblings just in case." One doc per task is the goal;
   a multi-layer task opens one doc per layer.

## Layout

- `architecture/` — how the app is put together and why
- `performance/` — rules and notes that keep the app fast
- `conventions/` — the "we do it this way" stuff (imports, naming, env, tests)
- `release/` — build, ship, and update the app
- `EXPO_RUNTIME_ARCHITECTURE.md` — the dual-runtime (Expo Go ⇄ native) design,
  kept at the docs root because it is cross-cutting: it owns detection,
  storage isolation, fail-loud behavior, rebuild triggers, and how to test
  both runtimes. Pairs with `architecture/hybrid-runtime.md` (the seams).

## The 1:1 rule

A future agent (or you, in six months) reads these docs instead of
archaeology. Three rules keep that promise:

1. **Same commit.** Code change and doc change land together. No "I'll update
   the doc later."
2. **No stale docs.** If a doc no longer matches the code, delete or rewrite
   it — a wrong doc is worse than a missing one.
3. **Router stays current.** `AGENTS.md` has a **Docs router** table and a
   `docs/` file map. Adding, removing, or renaming a doc means updating *both*
   (plus adding the doc's `> **Load when:**` line) in the same commit.

## What "documented" means

A pattern counts as documented when a new agent can implement it correctly using
only the router-suggested doc(s) + `CLAUDE.md` + `AGENTS.md`, without asking
anyone. If you had to ask, the doc is missing — write it.

## Doc format

- A `> **Load when: …**` trigger line (one line) — so an agent opening the doc
  in isolation can self-verify its choice
- A TL;DR line (readable in under 10 seconds)
- One topic per file; split files over ~300 lines
- A "Last verified against" footer: `expo@<ver>`, `react-native@<ver>`,
  `bun@<ver>`, date
