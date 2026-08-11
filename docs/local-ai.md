# Local AI Mode — Architecture

Design and implementation plan for AutoPilot's Local AI subsystem: Ollama +
AirLLM as first-class providers, free-choice modes (cloud / local / hybrid),
flaky-network-safe automatic fallback, and seamless model/provider routing —
**without rewriting the existing agent logic, cloud path, or session runner.**

Companion doc: [`context-manager.md`](./context-manager.md) (the Context
Manager Agent, available in every mode).

## 1. Principles

- **Never rewrite existing agent logic.** The session runner (`llm.stream`,
  tool loops, event publishing, compaction) is untouched.
- **Never break cloud mode.** Default mode is `cloud`, which behaves exactly as
  today. Local providers, router, and fallback are opt-in.
- **Never duplicate execution paths.** Ollama and AirLLM reuse the existing
  `OpenAICompatibleChat` protocol/route from `@autopilot-ai/llm`. Model
  selection goes through the existing `SessionRunnerModel` resolver; only the
  *source* of the model (and of per-turn context) is swappable.
- **No mocks.** Model lists come from real daemons (`Ollama /api/tags`,
  `airllm /v1/models`). Interfaces are built before implementations, but
  nothing fabricated.
- **Context Manager is available in all modes** and is mode-agnostic.

## 2. Modes — free user choice

```
config.local.mode: "cloud" | "local" | "hybrid"     (default "cloud")
```

| Mode | Behavior |
| --- | --- |
| `cloud` | All turns use the session's cloud model. Local runtimes idle. Optional rescue: `routing.fallback.enabled` may drop to local on a *confirmed* outage and auto-recover. |
| `local` | Fully offline. Router returns only local role models (Ollama coder, AirLLM planner). No internet, no key fetches. |
| `hybrid` | Roles span cloud + local (e.g. planner=AirLLM, coder=Ollama, reviewer=cloud). Router + fallback operate across the chain. |

The user picks freely at any time — settings mode selector, `/mode
<cloud|local|hybrid>`, or `/local`. A mode change is a provider-set change and
goes through the same Context Manager handoff as a model switch, so context
survives every mode change. Mode switching reuses the existing `switchModel`
path; mode only decides which providers the router may return. Selecting
`hybrid` auto-enables `local.routing.auto` (phase routing) unless the user
pinned the value explicitly.

## 3. Component diagram

```
┌────────────────────────────── packages/app (web UI) ──────────────────────────────┐
│  Settings "Local AI" tab ──► config.updateGlobal ──► config.local (global config) │
└──────────────────────────────────────────┬────────────────────────────────────────┘
                                           │
┌────────────────────────────── packages/tui (terminal) ────────────────────────────┐
│  /local · /mode · /models ("Local Models" section) · Local Mode indicator        │
└──────────────────────────────────────────┬────────────────────────────────────────┘
                                           │
┌─────────────────────────── packages/autopilot ────────────────────────────────────┐
│  context-manager TS bridge client      local bridge/daemon lifecycle wiring      │
└───────────────┬──────────────────────────────────────────────┬───────────────────┘
                │                                              │
┌───────────────▼─────────────────┐            ┌────────────────▼───────────────────┐
│  packages/core session runner   │  reads    │  packages/local (@autopilot-ai/local)│
│  session/runner/llm.ts          │◄─────────►│  ollama-daemon · airllm-bridge      │
│   one llm.stream per turn       │            │  connectivity · ModelRouter ·       │
│   └ model: SessionRunnerModel   │            │  LocalRuntime (queue/warm-up/idle)  │
│   └ context: CM turn-boundary   │            │  config.local schema               │
└───────────────┬─────────────────┘            └───────┬───────────────┬────────────┘
                │                                     │               │
┌───────────────▼─────────────────┐   ┌───────────────▼───┐   ┌────────▼──────────────┐
│  packages/llm (providers)       │   │  agents/context-   │   │  python/airllm        │
│  Ollama facade (OpenAICompatible)│   │  manager (Python)  │   │  airllm_server.py      │
│  OllamaEmbed protocol           │   │  orchestration,    │   │  (managed subprocess)  │
│  + airllm OpenAICompatible family│   │  all modes         │   │                        │
└───────────────┬─────────────────┘   └────────────────────┘   └────────────────────────┘
                │
   Ollama daemon (127.0.0.1:11434) · cloud providers · external OpenAI-compatible endpoints
```

## 4. Providers

### 4.1 Ollama (`packages/llm/src/providers/ollama.ts`)

- **Chat/tools/streaming**: the shared `OpenAICompatibleChat` route pointed at
  `http://127.0.0.1:11434/v1`. Streaming SSE, tool calling, structured output,
  cancellation, and retries are inherited from the existing protocol.
- **Embeddings**: a minimal new `OllamaEmbed` protocol over `/api/embed`
  (used by the Context Manager's semantic retrieval; no RAG consumer today).
- **Daemon lifecycle** (`packages/local/src/ollama-daemon.ts`): detect the
  `ollama` binary → detect a running daemon (`/api/version`) → auto-start
  (`ollama serve`, managed child process) → list installed models
  (`/api/tags`) + metadata (`/api/show`) → keep_alive policy + idle unload.
- **Catalog registration**: daemon models are registered into the per-location
  `Catalog` as `native` API models carrying `url` + `settings` (the existing
  `Model.Api` union supports this). Real models only — no hardcoded list.
- **Resolver extension**: `session/runner/model.ts` gains a branch for
  `api.type === "native"` local models that builds the OpenAICompatible route
  from `api.url`. All existing paths unchanged.

### 4.2 AirLLM (`python/airllm/airllm_server.py`)

AirLLM is a CUDA-only Python library with no official OpenAI-compatible
server, so AutoPilot ships a small repo-owned bridge:

- Exposes `/v1/chat/completions`, `/v1/models`, `/v1/embeddings`, and `/health`
  (`packages/local/src/airllm-bridge.ts` also decodes `/health` into a typed
  `Health` payload and probes it with `healthInfo`).
- Configured via `config.local.airllm`: model (HF id or local path),
  compression (`none`/`4bit`/`8bit`), context, python binary, GPU, CPU threads,
  RAM/VRAM limits. `AIRLLM_SERVER` overrides the managed script path.
- **Managed lifecycle** (`AirLLMBridge.ensure` / `AirLLM.start`): the bridge
  is spawned **only when the project explicitly opts in** — `airllm.managed:
  true` with no external `endpoint` override. A background sync never surprises
  the user with a Python subprocess; unconfigured or external endpoints are
  probed but never spawned. `ensure` starts the process, polls `/health` until
  ready (default 60s), and reports whether it started or was already running.
  An **external-endpoint override** allows any already-running
  OpenAI-compatible endpoint.
- **Catalog registration** (`AirLLMBridge.syncCatalog`): bridge models are
  upserted into the per-location `Catalog` as `native` local models pointing at
  the `/v1` endpoint; models no longer served are removed on re-sync. AirLLM
  is text-only and cannot call tools, so its models register
  `capabilities: { tools: false, input: ["text"], output: ["text"] }` and the
  provider loader marks them `toolcall: false`.
- AutoPilot talks to it through the same `OpenAICompatibleChat` route.
- **Usage**: planner / architecture / large-context reasoning. Not the default
  coder. Cannot run on CPU — it is code-complete with recorded/contract tests
  here and live-tested on GPU machines.

## 5. Model Router (`packages/autopilot/src/router/`)

Implemented as `ExecutionRouter` (`router.ts`) with the auto phase detector in
`phase.ts`; it sits behind the existing resolver. When Local Mode is off it
returns the session's selected model — zero behavior change.

- **Roles**: planner (default AirLLM), coder (Ollama code model), reviewer
  (Ollama, optional review pass), debugger (coder model).
- **Auto phase detection** (recommended, fully automatic): `RouterPhase.
  detectPhase` runs a pure, deterministic regex over the user's plain-text
  prompt — planning/design/architecture/breakdown language selects the
  `planner` phase, everything else is `coder`. Gated by `local.routing.auto`
  (default `false`). `roleModel(phase)` then resolves the phase's configured
  role preference (e.g. `local.execution.planner.preferred`); a planner turn
  that is unavailable in **hybrid** mode falls back to the coder role, and an
  exhausted role list is a typed error, never an invented fallback.
- **Session integration**: `SessionPrompt.autoTurnModel` selects the
  phase-matched role model for the turn when `routing.auto` is on (local or
  hybrid modes only); otherwise the legacy model resolution is unchanged.
- **Hybrid-ready**: `/mode hybrid` auto-enables `routing.auto` unless the user
  pinned it explicitly; `routing.hybrid` is a config value, not new code.

```
user prompt ──► RouterPhase.detectPhase(text) ──► ExecutionRouter.roleModel(phase)
  planner phase → AirLLM (implementation plan → persisted to Context Manager)
  coder phase   → Ollama code model
  reviewer phase→ Ollama/cloud reviewer
```

## 6. Offline fallback — flaky-network-safe

A single failed request **never** switches providers. Fallback is decided by a
circuit-breaker + grace window, and recovery is automatic and sticky-verified.

```
                transient fail (timeout/5xx/DNS/TLS/reset/rate-limit)
   cloud ──────────────────────────────► retrying (cloud)
     ▲                                        │  retry w/ backoff; grace window (~10s)
     │         health OK for N consecutive    │  2-3 failures within 60s window
     │         probes, sustained ≥30s         ▼
   └──────────────────────────────────► local (fallback)  "Cloud unavailable — switching to Local Mode…"
                                             │  background Connectivity fiber probes every ~15s
                                             │  stable window → auto switch back → "Cloud is back — resuming…"
```

- **Classification**: retryable (transient network, 5xx, 429, key/credential
  fetch failure) vs. hard auth (401/403 with a *valid cached* key). Only hard
  auth may trigger fallback, and only per `fallback.onAuthFailure` (default
  off). Key-fetch failure is retryable — a flaky network blocks key fetch too.
- **Config** (`routing.fallback`): `graceMs` (10s), `minFailures` (3),
  `windowMs` (60s), `onAuthFailure` (false), `autoRecover` (true),
  `probeIntervalMs` (15s), `recoverStableMs` (30s).
- **Integration**: transport retries stay in `route/executor.ts`; the policy
  state machine lives in the router/connectivity layer (model-selection
  concern, not transport). Model switch-backs use the existing `switchModel`
  path + Context Manager handoff. Mid-turn transient stream errors retry the
  same turn on cloud (bounded); only confirmed outage retries on local.

## 7. Context Manager

Mode-agnostic, available in cloud / local / hybrid. Lifecycle is tied to
instance startup, not Local Mode. Compression is deterministic-first (no model
dependency) with optional semantic compression via Ollama embed. On outage it
degrades to the existing TS context assembly with no session interruption.
See [`context-manager.md`](./context-manager.md).

## 8. Configuration (`config.local`, schema in `packages/core/src/v1/config/local.ts`)

```ts
mode: "cloud" | "local" | "hybrid"            // default "cloud"
enabled: boolean                              // default false
ollama:  { endpoint, autoStart, keepAliveSeconds, numThread, ramLimitMb, vramLimitMb }
airllm:  { endpoint, managed, model, compression, context, pythonBin, gpu, cpuThreads, ramLimitMb, vramLimitMb }
roles:   { planner, coder, reviewer }          // model refs
routing: { auto, hybrid, fallback: { enabled, graceMs, minFailures, windowMs, onAuthFailure, autoRecover, probeIntervalMs, recoverStableMs } }
limits:  { maxContextTokens, maxOutputTokens }
contextManager: { enabled, endpoint, autoStart, maxContextTokens, snapshotInterval, trace }
```

`local.execution.<role>.preferred` holds model refs for auto phase routing
(e.g. `["ollama/qwen2.5-coder:14b"]`), taking precedence over the legacy
`roles` map.

### Tool capability gating

Tool support is a **per-model capability**, and text-only local models never
see tools so they cannot emit hallucinated tool calls:

- `capabilities.toolcall` is set by each provider loader (Ollama: `true`,
  AirLLM: `false`).
- `provider.<id>.models.<id>.tool_call` (`packages/core/src/v1/config/provider.ts`)
  overrides it per model and wins over daemon discovery.
- `SessionTools.resolve` returns no tools when `model.capabilities.toolcall` is
  false, so a local planner model is a text-only participant by construction.

The schema is standalone for M0 and is merged into the global config
(`ConfigV1`) in a later phase via the existing `config.updateGlobal` path.

## 9. Commands & settings (later phases)

- `/local` — enable Local Mode, print the role table.
- `/mode <cloud|local|hybrid>` — switch modes.
- `/models` — add a "Local Models" section populated from real daemon queries.
- Settings (web app, settings-v2) — "Local AI" tab with the full field set.
- `autopilot local` — status command (daemons, roles, connectivity).

## 10. Sequence — cloud → local failover

```
session turn
  ├─ ModelRouter.resolve(session, attempt=1) → cloud model
  ├─ llm.stream(request)  fails w/ connectivity-class error
  ├─ Connectivity probe → confirmed outage & routing.fallback.enabled
  ├─ ModelRouter.resolve(session, attempt=2) → local role model
  ├─ runner retries the SAME turn on local (contained retry hook)
  ├─ emits session event "Cloud unavailable. Switching to Local Mode…"
  └─ Context Manager handoff snapshot → local continues exactly where cloud stopped
     background Connectivity fiber → stable cloud window → auto switch back (handoff again)
```

## 11. Sequence — planner → coder routing

```
user prompt ──► ModelRouter (auto phase detection)
  planner turn: AirLLM ──► implementation plan ──► Context Manager (persisted)
  coder turn:   Ollama   ──► code generation (plan state injected via Context Manager)
  reviewer turn (optional): reviewer model reviews plan/diff
```

## 12. Milestones & validation

Each milestone ends with `bun typecheck` (all packages), `oxlint`, Python
`ruff` + `pytest`, and existing tests green. Rollback-safe at every step.

| # | Milestone | Validation |
| --- | --- | --- |
| M0 | Arch docs, `packages/local`, `agents/` layout, `config.local` schema | typecheck clean; python imports; no core changes |
| M1 | Provider foundation: Ollama facade + embed protocol + airllm family + native resolver branch | recorded tests; typecheck; cloud path unchanged |
| M2 | Ollama runtime: daemon detect/start/list → catalog; `/local` + `/models` section | live streaming on Ollama; no fake entries |
| M3 | AirLLM bridge (Python) + lifecycle | bridge contract tests; GPU-machine live test documented |
| M4 | Context Manager skeleton: package, async server, stores, TS bridge, turn-boundary hook + graceful fallback | degrade-to-legacy path proven; latency budget check |
| M5 | CM depth: ranking, dedup, versioning/snapshots/deltas, sliding window, validation, expiration, memory tiers, sync, retrieval, metrics | unit tests + perf vs targets |
| M6 | Router auto-switch + handoff integration | cloud↔AirLLM↔Ollama handoff scenario |
| M7 | Offline fallback (proactive + mid-turn retry) | flaky-network sims (dead/erratic endpoints); no false fallback |
| M8 | UI/settings + persistence | mode/roles persist across restart |
| M9 | Benchmarks vs targets, offline sims, provider-switch + long-session tests, no-mock audit, docs | acceptance criteria below |

**Implemented** (see §4–§5): M2 (Ollama daemon discovery → catalog, including
the tool-capability flags), M3 (managed AirLLM bridge with opt-in spawning,
`/health`, and catalog sync), and M6 (router auto phase detection + hybrid
planner→coder fallback + `routing.auto` gating). M1's native local-model
resolver branch and per-model `tool_call` overrides are also in place.

## 13. Acceptance criteria

- Existing cloud functionality unchanged; `/local` works; `/models` lists real
  installed Ollama models.
- AirLLM used automatically for planning when configured; Ollama code model for
  implementation.
- Offline fallback preserves context and auto-recovers; context survives every
  provider, model, and mode switch.
- No mock implementations remain. All tests pass. Documentation updated.

## 14. Risks / non-goals

- AirLLM not live-testable on this CPU-only Windows box (CUDA) — mitigated by
  recorded cassettes + bridge contract tests.
- Mid-turn fallback is the single contained change to `session/runner/llm.ts`
  (a retry hook); everything else is model-selection/context-layer.
- Embeddings have no consumer today — thin API, no RAG.
- No core/agent logic rewritten; cloud path untouched when Local Mode is off.
