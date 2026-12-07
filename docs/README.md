# docs/

TL;DR: this folder is where every non-obvious thing about this codebase is written down.
Code and docs must stay **1:1** — if you change what a doc describes, update the doc in
the same commit.

## Layout

- `architecture/` — how the app is put together and why
- `performance/` — rules and notes that keep the app fast
- `conventions/` — the "we do it this way" stuff (imports, naming, env, tests)
- `release/` — build, ship, and update the app

## The 1:1 rule

A future agent (or you, in six months) reads these docs instead of archaeology.
Three rules keep that promise:

1. **Same commit.** Code change and doc change land together. No "I'll update the doc
   later."
2. **No stale docs.** If a doc no longer matches the code, delete or rewrite it — a wrong
   doc is worse than a missing one.
3. **Index stays current.** `AGENTS.md` has a "docs/ index" table. Adding, removing, or
   renaming a doc means updating that table in the same commit.

## What "documented" means

A pattern counts as documented when a new agent can implement it correctly using only
this folder + `CLAUDE.md` + `AGENTS.md`, without asking anyone. If you had to ask, the
doc is missing — write it.

## Doc format

- TL;DR line at the top (readable in under 10 seconds)
- One topic per file; split files over ~300 lines
- A "Last verified against" footer: `expo@<ver>`, `react-native@<ver>`, `bun@<ver>`, date
