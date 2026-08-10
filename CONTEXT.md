# AUTOPILOT rebrand — session context

> Working notes so the next session can pick up without re-investigating.
> Repo root: `F:\ap 1\Autopilot-ML--2` · Branch: `rebrand/autopilot-ml`

## What was done (latest session)

### 1. CLI logo "still old" mystery — root cause found
- The CLI source already rendered the new art everywhere. All CLI logo imports resolve
  through `packages/autopilot/src/cli/logo.ts` (1-line re-export `export * from "@autopilot-ai/tui/logo"`)
  → workspace junction `packages/autopilot/node_modules/@autopilot-ai/tui` → `packages/tui/src/logo.ts`.
- The stale logo came from the **globally installed compiled binary**, not the source:
  `C:\Users\aishu\AppData\Roaming\npm\node_modules\autopilot\bin\autopilot.exe`
  (old build `0.0.0-rebrand/autopilot-ml-202608031827`, 174 MB, built Aug 3 before the wordmark art change).

### 2. Wordmark compaction (today's main task)
- Old art: 118 cols × 13 rows (each half 58 cols), halves derived separately → the T and O
  letterforms differed between the dim "AUTO" and bright "PILOT" halves.
- New art in `packages/tui/src/logo.ts`: **54 cols (left 27 + right 26) × 11 rows**, built from
  ONE shared glyph set (A/U/T/O/P = 6-wide, I/L = 2-wide) so T and O are pixel-identical
  across both halves. Keeps original letterforms (A crossbar, T cap, P descender) at smaller scale.
- Generator script (kept for future tweaks): `C:\Users\aishu\AppData\Local\Temp\opencode\gen-logo.mts`
- Source of truth: `C:\Users\aishu\AppData\Local\Temp\opencode\wordmark\wordmark-user.svg`
  (`viewBox="0 0 1860 383"`, 9 paths; T = paths 3/9, O = paths 4/8 are structurally identical shapes).

### 3. Build + install
- Build cmd (works): `bun run build --single --skip-embed-web-ui` in `packages/autopilot`
  → `dist/autopilot-windows-x64/bin/autopilot.exe` (build script `script/build.ts`; installs
  `@opentui/core@0.4.5`, `@parcel/watcher@2.5.1`, `@ff-labs/fff-bun@0.9.4`; smoke-tests `--version`).
- New binary version: `0.0.0-rebrand/autopilot-ml-202608042033`.
- Replaced global exe; previous binary saved as `autopilot.exe.bak` in the same npm dir.
- Verified: `autopilot --version` and `autopilot --help` (global PATH) render the compact wordmark.

### 4. Committed
- `d24dff583 fix(tui): shrink wordmark and unify T/O letterforms` — staged ONLY
  `packages/tui/src/logo.ts` + `packages/autopilot/src/cli/ui.ts` (the wordmark feature).

## Key files
- `packages/tui/src/logo.ts` — exports `logo` (left/right), `go` (compact 4-row mark), `marks = "_^~,"`. `go`/`marks` were left untouched; splash + bg-pulse use `go`.
- `packages/autopilot/src/cli/ui.ts` — `plain()` + `draw()` render the dim/bright halves.
- Other `logo`/`go` consumers (all index-based, size-agnostic):
  `cli/cmd/run/splash.ts`, `tui/src/component/logo.tsx`, `tui/src/util/presentation.ts`, `tui/src/component/bg-pulse-render.ts`.
- Renderers handle `█`/`▀`/space plus special marks `_` (bg block), `^` (fg+bg ▀), `~` (shadow ▀), `,` (shadow ▄).

## Commands
- Run CLI from source: `cmd /c "bun run --conditions=browser ./src/index.ts --help < NUL"` (in `packages/autopilot`; PowerShell reserves `<`, hence `cmd /c`).
- Typecheck: `bun typecheck` from `packages/tui` and `packages/autopilot` (tsgo; both pass).
- Dev TUI: `bun dev` from `packages/autopilot` (per AGENTS.md run in tmux, capture with `tmux capture-pane`).

## Git state (IMPORTANT — many uncommitted rebrand changes)
`git status` on `rebrand/autopilot-ml` shows ~100 modified + untracked files that are NOT committed:
- All `packages/console/app/src/asset/brand/*` and `packages/console/app/src/asset/lander/*` (favicons, logos, wordmarks)
- `packages/app/*`, `packages/web/*`, `packages/docs/*`, `packages/enterprise/*`, `packages/ui/*`, `packages/stats/*`, `packages/identity/*` (favicons + brand assets)
- `packages/core/*`, `packages/schema/src/agent.ts`, `packages/autopilot/src/agent/agent.ts` + tests, `packages/tui/src/*` (routes, components, context)
- Untracked: `packages/app/src/components/ui/*`, `packages/app/src/lib/`, `packages/app/ui.config.json`,
  `packages/autopilot/script/probe-catalog.ts`, `packages/autopilot/src/agent/prompt/{ask,debug,multitask}.txt`,
  `packages/console/app/src/asset/brand/brand-assets-light.svg`,
  `packages/console/app/src/asset/lander/autopilot-wordmark-simple-{dark,light}.svg`, `specs/v2/modes.md`
- `bun.lock` + several `package.json` modified.
These are NOT part of today's wordmark task and were intentionally left uncommitted.

## Next steps (when continuing)
1. Review/commit the remaining rebrand changes (the ~100 files above) when ready.
2. Optional: verify interactive TUI logo via `bun dev`.
3. The compact wordmark may still be tweaked via `gen-logo.mts` → regenerate → update `packages/tui/src/logo.ts` → rebuild + reinstall (steps above).
