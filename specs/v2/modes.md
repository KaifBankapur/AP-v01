# Modes: Ask, Plan, Build, Debug, Multitask

Status: **Implemented** — core, app, TUI, and V1 parity all landed; design below matches the code.

## Problem

Today there are effectively two user-facing "modes": **Plan** and **Build**. Plan and
Build are not enum values or delivery modes — they are *native agents* registered in
the `AgentV2` registry. The "mode switcher" in both the app and the TUI is an agent
switcher, and the session core already branches behavior on `input.agent.name`
(e.g. the Plan-mode reminder injection in `packages/autopilot/src/session/reminders.ts`).

We want three more modes with distinct behavior and a coherent product story:

- **Ask** — quick Q&A about the codebase/concepts. No edits, no state-changing commands.
- **Debug** — diagnose failures by reproducing with build/test commands. No edits; hands
  a concrete fix plan back to Build.
- **Multitask** — decompose a large request into independent units of work and execute them
  in parallel (as parallel tool calls; see §7 for the `task`-tool deviation), then integrate.

Requirements from the master prompt:

1. Mode is always visible; never auto-hidden, never dropped (even with a single agent).
2. `Tab` cycles through modes, `Shift+Tab` cycles backwards. Canonical cycle order:
   **Ask → Plan → Build → Debug → Multitask** (custom agents continue the cycle after).
3. Every mode has a distinct system prompt, tools, permissions, color, and description.
4. Mode choice persists across sessions and applies to new sessions.
5. Ask/Debug/Multitask behave distinctly without regressing Plan/Build.
6. UI shows which mode is active (accent color / indicator) in app and TUI.
7. Multitask orchestrates independent units of work; the V2 session runner has no `task`/subagent-spawn tool, so it uses parallel tool calls (§7).
8. Self-review loop: typecheck + build after each phase; no regressions.

## Current architecture (verified)

- **Modes = agents.** Native agents are seeded in the Registered plugin
  `packages/core/src/plugin/agent.ts` via `ctx.agent.transform((draft) => draft.update(...))`.
  Seeds today: `build` (line 125), `plan` (137), `general` (156, subagent), `explore` (163,
  subagent), plus hidden `compaction`/`title`/`summary` (184/191/198). `AgentV2.defaultID =
  ID.make("build")` in `packages/core/src/agent.ts:10`.
- **Wire contract** `packages/schema/src/agent.ts` — `Agent.Info`: `id, model?, request,
  system?, description?, mode ("subagent"|"primary"|"all"), hidden, color?, steps?,
  permissions`. `Agent.Color` = `#rrggbb` | `"primary"|"secondary"|"accent"|"success"|"warning"|"error"|"info"`.
  `Info.empty(id)` defaults `mode: "all", hidden: false, permissions: []`.
- **Registry order is insertion order.** `AgentV2.all()` returns `Map` values in seed
  order, so today's list is `[build, plan, general, explore, compaction, title, summary]`.
  The app's agent list (`packages/app/src/context/local.tsx:70`) and the TUI's agent list
  both filter `mode !== "subagent" && !hidden`, so the effective mode order today is
  `[build, plan]` plus custom agents.
- **Default is order-independent.** `AgentV2.selectedDefault` (core/src/agent.ts:69-79)
  prefers configured `default`, then `build`, then first selectable. The app's
  `resolveAgent` (`packages/app/src/context/local-agent.ts:5-7`) matches name, then
  `"build"`, then `[0]`. So changing seed order does not change default selection.
- **Cycling already exists.**
  - TUI: `tab`/`shift+tab` → `agent.cycle`/`agent.cycle.reverse` → `local.agent.move(1|-1)`
    (`packages/tui/src/config/keybind.ts:130-131, 336-337`; `packages/tui/src/app.tsx:698-739`;
    `packages/tui/src/context/local.tsx:108-118`).
  - App: `local.agent.move(1|-1)` exists (`packages/app/src/context/local.tsx:218-231`) and
    is exposed as two command-palette entries (`packages/app/src/pages/session/use-composer-commands.tsx:71-80`),
    but there is **no Tab keybind** and the entries are `disabled: !local.agent.visible()`.
- **Mode visibility (app).** `local.agent.visible()` =
  `settings.visibility.customAgents() || hasCustomAgent(list())` (`local.tsx:71`) — the whole
  switcher is hidden when there are no custom agents and the "Show custom agents" setting is
  off, and `current()` then hardcodes `"build"` (`local.tsx:187`).
- **Persistence (app).** `local.agent.set` writes `{agent, model, variant}` to per-session
  `Saved.session` (or the draft for a new session). `store.current` holds a workspace-level
  last agent; verify whether it is persisted to disk (it may already cover "persists across
  sessions"; if not, persist it).
- **TUI colors.** The prompt indicator shows the agent name colored via
  `local.agent.color(name)` (`packages/tui/src/context/local.tsx:119-131`): uses
  `agent.color` (hex or named theme color) when set, otherwise theme palette by index.
  Native agents currently set no color. The app picker shows plain names only
  (`session-composer-controls.ts:40`, `prompt-input-v2.tsx:453`).
- **TUI persistence.** `agentStore.current` is in-memory only (`tui/src/context/local.tsx:80-82`);
  not persisted across sessions.
- **Plan-mode injection.** `packages/autopilot/src/session/reminders.ts` injects
  `PROMPT_PLAN` / `BUILD_SWITCH` text based on `input.agent.name === "plan"` and a
  `wasPlan` check, gated on `flags.experimentalPlanMode`. New modes need no equivalent
  injection; their distinct behavior lives in their system prompts and permissions.
- **V1 parity.** `packages/autopilot/src/agent/agent.ts` maintains a parallel V1 native
  agent map (`build/plan/general/explore/compaction/title/summary`, plus `default_agent`
  sorting). V1 is legacy (AGENTS.md: do not bridge through `SessionPrompt.loop`), but the
  new modes should be added there too so nothing regresses.

## Design

### 1. Three new native mode agents

Registered in the V2 core plugin seeds, in canonical order (see §2). All are
`mode: "primary"`, `hidden: false`.

| id | color | description | permissions |
|----|-------|-------------|-------------|
| `ask` | `#2563EB` | "Ask mode. Answers questions about the codebase and about software concepts. Never edits files and never runs state-changing commands." | read-only: `grep/glob/list/read/webfetch/websearch` allowed, everything else denied |
| `plan` | `#F59E0B` | existing plan seed (unchanged behavior) | existing plan ruleset (no edits, plan file writes) |
| `build` | `#16A34A` | existing build seed (unchanged) | existing defaults + `question`/`plan_enter` allow |
| `debug` | `#DC2626` | "Debug mode. Diagnoses failures by reading code and running builds and tests. Never edits files; hands a concrete fix plan to Build." | like plan: everything allowed **except** `edit` (deny). `question` allowed; no `plan_enter`/`plan_exit` |
| `multitask` | `#7C3AED` | "Multitask mode. Orchestrates large requests by decomposing them into independent workstreams, executing them in parallel, and integrating the results." | same as build |

Ask uses the same deny-then-allow pattern as the `explore` seed (mirror
`readonlyExternalDirectory` and the `*.env` ask rules). Debug mirrors the `plan` seed's
shape (deny `edit` on `"*"`), without plan-specific rules. Multitask reuses build's ruleset
verbatim — its distinctiveness is the system prompt, not permissions.

System prompts follow the existing inline-const pattern in the plugin file
(`PROMPT_EXPLORE`, `PROMPT_COMPACTION`, …). Drafts:

- **Ask**: expert Q&A; read code with `read/grep/glob`, use `websearch/webfetch` for
  conceptual questions; answer concisely with `file:line` references; if a change is
  warranted, say so and recommend switching to Plan/Build. Never edit; never run bash.
- **Debug**: diagnostics specialist; reproduce via `bash` (build/test/run) and read
  logs; isolate root cause; produce a precise fix plan; **never edit**; end with a
  ready-to-execute handoff to Build (or Plan).
- **Multitask**: orchestrator; decompose the request into independent units of work and
  track them with a todo list; execute units concurrently with parallel tool calls, each
  with its own focused context; review results for cross-file consistency (shared
  interfaces, imports, naming) before integrating; make the final integration edits
  yourself. Keeps one `llm.stream` per provider turn per the session core contract.

### 2. Canonical cycle order

Verified wiring: the server's agent list handler is `AgentV2.Service.all()`
(`packages/server/src/handlers/agent.ts`), which returns registry insertion order
(`packages/core/src/agent.ts:102-104`). Both the app (`bootstrap.ts` →
`normalizeAgentList`) and the TUI (`sync.data.agent`) consume that endpoint, so seeding
`ask, plan, build, debug, multitask, general, explore, compaction, title, summary` makes
cycling and the picker canonical everywhere. Custom agents (registered after native seeds)
append after the native modes and continue the cycle.

`packages/schema/src/agent.ts` now exports the shared set `Agent.PrimaryModes =
["ask","plan","build","debug","multitask"]`, used by the app for visibility gating.

Note: the V1 list (`packages/autopilot/src/agent/agent.ts` `list()`) still sorts
build-first then alphabetical — that is legacy behavior and intentionally unchanged; only
the current protocol drives app/TUI ordering.

### 3. Tab cycling

- **TUI**: already wired (`tab`/`shift+tab` → `agent.cycle`/`agent.cycle.reverse` →
  `local.agent.move(1|-1)`). Order is now canonical via §2. `agentStore.current` is
  restored on boot and persisted on `set`/`move`.
- **App**: implemented in the V2 composer hook (`usePromptInputV2Controller`) via the
  controller's `view.onKeyDown`. With the popover closed and the machine idle in normal
  mode, an unhandled `Tab`/`Shift+Tab` reaches `view.onKeyDown`
  (`session-ui/.../interaction.ts:235`), which cycles `props.controls.agents` through
  `select` (equivalent to `local.agent.move`, and it persists). Shell mode and any popover
  interaction keep Tab's default behavior. `Mod+.` still opens the picker menu.

### 4. Mode always visible

`packages/app/src/context/local.tsx` now filters:

```
list()  = agents where mode !== "subagent" && !hidden
          && (name ∈ Agent.PrimaryModes || settings.visibility.customAgents())
visible = list().length > 0   // always true once the 5 native modes exist
```

The "Show custom agents" setting is retained and re-scoped: it controls whether *custom*
agents appear, not whether the switcher appears. `current()` no longer falls back to
`"build"` when the switcher is hidden. `use-composer-commands.tsx` `agent.cycle` /
`agent.cycle.reverse` `disabled: !local.agent.visible()` guards were removed. The dead
`hasCustomAgent` helper and its test were deleted.

### 5. Persistence

- **App**: per-session agent already persists (`Saved.session`). The workspace-level last
  selection is now persisted too: `local.agent.set` and `write` store a `workspace` state
  (agent + model + variant) alongside `session` in the same persisted store
  (`packages/app/src/context/local.tsx`), restored as `store.current` on boot. The default
  remains `build` (`resolveAgent`) when nothing was persisted.
- **TUI**: `agentStore.current` now persists to `{state}/agent.json` and is restored on
  boot (`packages/tui/src/context/local.tsx` `createAgent`), following the existing
  model/session persistence pattern. Restoring the *last user message's* agent when
  resuming a session already exists.

### 6. UI indicators

- **TUI**: already colors the active mode via `agent.color`; the five native modes now ship
  distinct hex colors, so indicators are distinct immediately.
- **App**: `PromptInputV2Option` gained an optional `tone` and `PromptInputV2Select`
  renders a leading color dot (inline `background-color`) for the current agent in the
  trigger and for every option in the menu
  (`packages/session-ui/.../prompt-input/{types.ts,index.tsx}`). The app maps agents to
  options at `packages/app/src/components/prompt-input-v2.tsx:453`, resolving each name to
  `agentColor(name, wireColor)` — hex colors from the wire win; the existing CSS-variable
  palette is the fallback. No mode icons: the app icon set has no suitable per-mode glyphs.

### 7. Multitask execution

**Deviation from the original plan:** the V2 `ToolRegistry` (`packages/core/src/tool/`) has
no `task`/subagent-spawn tool — `subagent_permissions` and the `task` tool are V1/autopilot
scope. The `general`/`explore` subagents still exist for orchestration outside the session
runner, but Multitask's system prompt relies on **parallel tool-call orchestration**
(todo list → concurrent tool calls per unit → consistency review → integration edits), not
on delegating to spawned subagents. No new engine machinery.

### 8. V1 parity

Implemented: `ask`/`debug`/`multitask` native entries in
`packages/autopilot/src/agent/agent.ts` with matching descriptions, colors, modes, and
prompts (`./prompt/ask.txt`, `./prompt/debug.txt`, `./prompt/multitask.txt`). `build` and
`plan` gained their hex colors. V1's default remains `build` (insertion order + `defaultInfo`
find logic). V1's `list()` sort is unchanged (legacy).

## Non-goals

- No new delivery modes (`steer`/`queue` unchanged).
- No changes to the `Agent.Info` wire schema (color/description/permissions already cover it;
  `Agent.PrimaryModes` is a plain exported constant, not a schema).
- No server clustering or drain changes.
- No legacy-SDK regeneration.

## Implementation status

All phases landed; typechecks green (schema, core, autopilot, session-ui, app, tui, server)
and relevant tests pass:

- `packages/core` — `bun test test/agent.test.ts` (8 pass, incl. the new canonical-order /
  color assertions; updated the seeded-set sort).
- `packages/app` — `bun test src/context/local-agent.test.ts src/context/global-sync/utils.test.ts`
  (9 pass); full suite 667 pass with 2 pre-existing unrelated failures (i18n parity for `ar`
  missing unrelated keys; `observe-element-offset` timeline observer).
- `packages/tui` — 188 pass / 3 fail + 1 error, all pre-existing Windows/env issues
  (`runtime.test.tsx` path separators, KV `kv.json` ENOENT because the local state dir is
  absent).

## Open questions (resolved)

1. **Colors** — user picked custom hex values: `ask=#2563EB`, `plan=#F59E0B`,
   `build=#16A34A`, `debug=#DC2626`, `multitask=#7C3AED`. Applied in both the V2 core seeds
   and the V1 native map; flow to the app wire as `agent.color` and render via the tone dot.
2. **"Show custom agents" setting** — retained and re-scoped: native modes are always shown;
   the checkbox gates only custom agents. English copy updated accordingly.
3. **Scope** — implemented core + app + TUI + V1 parity in one pass, as requested.
