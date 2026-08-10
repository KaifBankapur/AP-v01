# Context Manager Agent — Architecture

A single source of truth for all AutoPilot context: conversation, project,
codebase, execution, agent, planning, model, retrieval, memory, and tool
context. It orchestrates context only — it never plans or codes. It is
available in every mode (cloud, local, hybrid) and is model-agnostic.

Companion doc: [`local-ai.md`](./local-ai.md).

## 1. Purpose & principles

| Principle | Meaning |
| --- | --- |
| Single source of truth | All context flows through the Context Manager. No model side-channels, no agent-to-agent direct talk. |
| Model independence | Every model gets the identical structured context for the same request. |
| Agent independence | An agent switching from AirLLM→Ollama continues exactly where the previous stopped. |
| Zero context loss | Across restarts, model/provider/mode switches, and outages — never worse than the current TS assembly. |
| Orchestration only | It gathers, ranks, validates, compresses, versiones, and hands off. It never plans or codes. |

## 2. High-level architecture

```
 packages/core (session runner, TS)
   session/runner/llm.ts ──► ContextBridge client (TS) ──► Context Manager server (Python)
                                                                │
   turn boundary: get_context(contextRequest) ────────────────────┘
                                                                │
   ┌──────────────────────────────────────────────────────────────────────────────┐
   │  Context Manager (Python, agents/context-manager)                            │
   │  ┌──────────────┐ ┌──────────────┐ ┌───────────────┐ ┌─────────────────────┐ │
   │  │ Retrieval    │ │ Indexers     │ │ Memory tiers  │ │ Ranking & scoring   │ │
   │  │ vector store │ │ code · plan  │ │ short/mid/long│ │ recency·importance· │ │
   │  └──────────────┘ └──────────────┘ └───────────────┘ │ dependency·focus    │ │
   │  ┌──────────────┐ ┌──────────────┐ ┌───────────────┐ └─────────────────────┘ │
   │  │ Compressor   │ │ Versioning   │ │ Validation    │ ┌─────────────────────┐ │
   │  │ deterministic│ │ snapshot ·   │ │ stale files · │ │ Sync & handoff     │ │
   │  │ first        │ │ delta ·      │ │ broken refs · │ │ multi-agent · model │ │
   │  │              │ │ rollback     │ │ invalid plans │ │ switch · delta merge│ │
   │  └──────────────┘ └──────────────┘ └───────────────┘ └─────────────────────┘ │
   │  ┌────────────────────────────────────────────────────────────────────────┐  │
   │  │ Store layer (SQLite) · Session · Project · Memory · Snapshots ·        │  │
   │  │ Embeddings · Cache  — one store per responsibility                    │  │
   │  └────────────────────────────────────────────────────────────────────────┘  │
   └────────────────────────────────────────────────────────────────────────────────┘
```

## 3. Module breakdown

| Module | Responsibility |
| --- | --- |
| `store` | Persistence layer; one store per responsibility, never mixed (SQLite in M4/M5). |
| `lifecycle` | `create → update → compress → retrieve → handoff → expire` (revisited on every new event). |
| `versioning` | Snapshot: id, timestamp, version, checksum, parent, delta, rollback. |
| `context/ranking` | Score items: recency, importance, dependency, focus, agent request. |
| `context/dedup` | Cross-domain deduplication (same file in multiple sources). |
| `context/sliding` | Conversation sliding window. |
| `context/compression` | Deterministic digest-first compaction (no model dependency). |
| `context/retrieval` | Semantic retrieval over embedding store (Ollama embed). |
| `context/validation` | Missing files, broken refs, deleted symbols, invalid plans, stale summaries. |
| `context/expiration` | Prune old logs/plans/summaries/retrievals; keep important memory. |
| `context/memory` | Short/medium/long-term tiers with retention, privacy, and pruning. |
| `context/agents` | Per-agent view, agent intent, agent priority. |
| `context/model` | Provider/model facts, token budgets, capabilities. |
| `context/sync` | Live multi-agent synchronization with conflict detection + merge. |
| `metrics` | Latency, token counts, hit rates, event counts, log traces. |

## 4. Data models & interface

Models live in `src/context_manager/models.py` (`MemoryTier`, `PriorityClass`,
`ContextItem`, `ContextBundle`, `SnapshotRef`, `ProviderInfo`, `ModelInfo`,
`ContextRequest`); the public contract in `src/context_manager/api.py`:

```
get_context(request) → ContextBundle      # one turn's ranked/compressed bundle
build_prompt(request, bundle) → str       # system + task + plan + priorities
create_snapshot(session, reason) → SnapshotRef
restore_snapshot(snapshot) → ContextBundle
compress(session, budgetTokens) → items
rank(items, request) → items
merge(session, items) → bundle
sync(session, delta) → None
handoff(session, fromModel, toModel) → SnapshotRef
validate(session) → problems
update(session, event) → None
invalidate(session, itemIds) → None
clear_cache(session) → None
```

## 5. Priority & budgets

When the bundle exceeds the model's token budget, items drop in
`PriorityClass` order (highest first): SYSTEM → CURRENT_TASK → CURRENT_FILES →
IMPLEMENTATION_PLAN → RECENT_EDITS → ARCHITECTURE → CONVERSATION → MEMORY →
HISTORY. Compressed digests always rank above raw history of the same class.

## 6. Context lifecycle

```
event (message/tool/file/terminal/git) ──► ContextManager.update(session, event)
  ├─ indexers keep project/codebase facts current (incremental, never re-scan)
  ├─ memory tiers fold short→medium→long with retention & privacy rules
  ├─ validation marks stale files/broken refs (pruned on next retrieval)
  └─ versioning snapshots before: builds, refactors, large edits, agent switches,
     model switches, mode switches, compaction, handoff
turn ──► get_context(request)
  ├─ rank (recency · importance · dependency · focus · agent request)
  ├─ dedup across domains
  ├─ sliding window for conversation
  ├─ deterministic compression to fit budget
  ├─ semantic retrieval for retrieval-class items (embedding store)
  └─ validate → merge → ContextBundle (checksummed, traced)
```

Snapshots are stored with parent links + deltas + checksums so any point can
be rolled back (`restore_snapshot`).

## 7. Sequence — cloud ↔ AirLLM ↔ Ollama handoff

```
model switch (cloud → AirLLM planner, or AirLLM → Ollama coder, or /mode change)
  1. ContextManager.handoff(session, fromModel, toModel, trace)
     a. snapshot BEFORE the switch (reason = "model switch")
     b. capture focused summary + current plan state + open files + last step
     c. store delta (what changed since parent snapshot)
  2. switchModel (existing path) uses the SAME snapshot+delta
  3. next turn: get_context → bundle rebuilt from snapshot base + replay of delta
     → the new model continues exactly where the previous stopped
```

## 8. Storage & privacy

- Session store: ephemeral, cleared on session end.
- Project store: facts indexed once, updated incrementally.
- Memory tiers: separate stores with per-tier retention/pruning and privacy
  rules (persistent memory requires user consent/configuration).
- Snapshot store: bounded history with configurable retention.
- Cache store: retrieval/index caches, never persisted, cleared by
  `clear_cache`.
- Everything local to the machine; nothing leaves the runtime.

## 9. Performance & caching targets

| Metric | Target |
| --- | --- |
| `get_context` (cached) | ≤ 15 ms |
| `get_context` (cold, no retrieval) | ≤ 80 ms |
| Semantic retrieval call | ≤ 150 ms |
| Indexer event update | ≤ 50 ms (incremental) |
| Snapshot (small session) | ≤ 50 ms |
| Context Manager overhead per turn | ≤ 1% of turn time (degrade to legacy TS assembly if exceeded) |

Outage behavior: Context Manager fails softly — the TS bridge falls back to
the existing TS context assembly (compaction/system-context), and the session
continues with zero interruption. It resyncs from the last snapshot when the
server returns.

## 10. Failure & recovery

- Server unresponsive → bridge retries with backoff → legacy TS assembly.
- Snapshot corruption → checksum detects → restore from parent snapshot.
- Storage locked/corrupt → isolate store, rebuild indexes, never crash session.
- Model/provider outage → context path unaffected (Context Manager is mode-
  agnostic); routing handles the provider switch.
- Context Manager always read-only on session state; session state ownership
  stays with the session runner.

## 11. Test strategy & edge cases

- Unit: ranking, dedup, sliding window, compression, versioning, validation,
  expiration, memory folding.
- Contract: bridge ↔ server over the wire (JSON), latency within budget.
- Integration: handoff on switch; upgrade of an existing session; plan
  survival; degradation on outage + resync.
- Edge cases: empty session, no plan yet, budget < system prompt, enormous
  single message, cross-domain dupes, mid-edit snapshot, session restart.

## 12. Milestones

- **M4 — Skeleton**: package, async server, stores, TS bridge client, turn-
  boundary hook in `session/runner/llm.ts` with graceful fallback.
- **M5 — Depth**: ranking, dedup, versioning/deltas/snapshots, sliding window,
  validation, expiration, memory tiers, sync, retrieval, metrics.
