# AutoPilot ML — Repository Audit & A3 Poster Content

> **Audit mode:** read-only. No project files modified except this output file.  
> **Audit date:** 2026-11-16 (from system environment)  
> **Workspace audited:** `D:\autopilot-v01\AP-v01`  
> **Evidence basis:** source files, configs, docs, and commands actually run in this workspace (`git log`, `git ls-files`, `rg`, directory listings, file reads). Vendored/generated/excluded areas were not treated as source where noted.

---

## (A) Audit summary

### 1) Repo identity and map (top-level)
| Path | What it contains (evidence) | Classification |
|---|---|---|
| `packages/` | Monorepo packages: `autopilot` (CLI/app core, `packages/autopilot/package.json`), `core`, `llm`, `local`, `server`, `app`, `desktop`, `web`, `ui`, `tui`, `sdk`, etc. (`packages/*` listings) | **Core/product code** |
| `packages/autopilot/src/` | Main implementation: `cli/`, `agent/`, `session/`, `provider/`, `router/`, `local/`, `server/`, `tool/`, `mcp/`, `lsp/`, `plugin/` etc. | **Core** |
| `agents/` | `context-manager` Python package skeleton (ABC contracts) + `README.md` describing planned roles | **Experimental / planned (skeleton)** |
| `python/airllm/` | `airllm_server.py` — OpenAI-compatible FastAPI/Uvicorn bridge for AirLLM | **Core local-AI component (specialized bridge)** |
| `sdks/vscode/` | VS Code extension source (`src/extension.ts`, `package.json`, assets) | **Core integration (extension), not an IDE fork** |
| `docs/` | Architecture/design docs incl. `docs/local-ai.md` (milestones/status notes) | **Docs/design (includes planned items)** |
| `.autopilot/` | Project-local config, commands, skills, themes, tools (e.g. `skills/ml-engineer/*` templates, `command/*.md`) | **Project tooling/templates (mixed maturity)** |
| `script/`, `github/`, `infra/`, `nix/`, `patches/`, `specs/` | Build/release/devops/spec/support files | **Support/infrastructure** |
| `artifacts/`, `node_modules/`, `.git/` | Generated/vendored/artifacts | **Excluded from source counts** |

**Notable absence (vs claims):** no top-level `backend/` folder found; no `generated_apps/`, `logs/`, `memory_data/`, `test_memory/` directories found in workspace scan. `rg --files -g '*backend*'`/dir scans returned no `backend/` source tree.

### 2) Real entry points and how it runs
- **CLI binary:** `packages/autopilot/package.json` → `"bin": { "autopilot": "./bin/autopilot" }`, scripts include `dev` (`bun run --conditions=browser ./src/index.ts`), `build` (`script/build.ts`).
- **CLI commands (source):** `packages/autopilot/src/cli/cmd/` includes `local.ts`, `FreeLLMAPI.ts`, `run.ts`, `serve.ts`, `web.ts`, `tui.ts`, `models.ts`, `providers.ts`, `session.ts`, `agent.ts`, `mcp.ts`, `github.ts`, `pr.ts`, `account.ts`, `plug.ts`, `db.ts`, `stats.ts`, `export.ts`, `import.ts`, `generate.ts`, `upgrade.ts`, `uninstall.ts`, `acp.ts`, `attach.ts` (+ debug subcommands). **24 command files** total in `cmd/` (listing).
- **Local AI CLI:** `packages/autopilot/src/cli/cmd/local.ts` — actions `status|enable|disable|endpoint|mode` with modes `cloud|local|hybrid`.
- **FreeLLMAPI CLI:** `packages/autopilot/src/cli/cmd/FreeLLMAPI.ts` — `setup|status|models|use`, default model `auto`, small `auto`, configures provider `FreeLLMAPI` (`@ai-sdk/openai-compatible`) and global defaults.
- **Server/API layer:** `packages/autopilot/src/server/` and `packages/server/` exist in monorepo; repo-root Python FastAPI app found only at `python/airllm/airllm_server.py`.
- **VS Code extension:** `sdks/vscode/src/extension.ts` launches terminal command `autopilot --port ${port}` in split view, sets env `_EXTENSION_AUTOPILOT_PORT`, polls `http://localhost:${port}/app`, posts prompts to `/tui/append-prompt`. `sdks/vscode/package.json` contributes commands/keybindings; `publisher: sst-dev`, version `1.18.5`.
- **Desktop/web:** `packages/desktop/` (Tauri-oriented resources/scripts present), `packages/app/`, `packages/web/` present as packages (not audited as “VS Code fork”).
- **Install/run (documented):** `README.md` lists `curl -fsSL https://autopilot.ai/install | bash`, `npm i -g autopilot-ai@latest`, brew/scoop/choco/pacman/nix/mise, desktop downloads/releases. Actual npm registry availability/install success not verifiable from repo alone.

### 3) Major modules/agents and actual status
| Module/area | Evidence | What it does (observed) | Status |
|---|---|---|---|
| Built-in session agents | `packages/autopilot/src/agent/agent.ts` | Defines `build`, `plan`, `ask`, `debug`, `multitask` (primary) plus `general`, `explore`, `compaction`, `title`, `summary`; permissioned prompts/modes/colors; merge with user config | **Implemented in code (agent definitions/permissions)** |
| Execution router / modes | `packages/autopilot/src/router/router.ts`, `docs/local-ai.md` | Role/model selection over candidates; enforces local mode; cloud mode returns default model unchanged; hybrid/local preference logic | **Implemented core logic present; advanced routing described as milestones in docs** |
| Local runtime (Ollama/AirLLM) | `packages/local/src/{ollama-daemon,airllm-bridge,schema,index}.ts`, `packages/local/package.json` | Local AI package (daemon/bridge abstractions) | **Implemented package present (depth not fully audited)** |
| LLM providers/protocols | `packages/llm/src/providers/*` incl. `ollama.ts`, `airllm.ts`, `openai-compatible.ts`; protocols incl. `openai-compatible-chat.ts`, `ollama-embed.ts` | Provider/protocol abstraction layer | **Implemented framework modules present** |
| AirLLM bridge server | `python/airllm/airllm_server.py` | FastAPI app exposing `/health`, `/v1/models`, `/v1/chat/completions` (stream/non-stream), `/v1/embeddings` returns 501; lazy CUDA model load via `airllm.AutoModel`, serialized generation lock | **Implemented bridge (CUDA-dependent runtime)** |
| Context Manager agent | `agents/context-manager/src/context_manager/{api,models,core/store}.py`, `agents/README.md`, `docs/context-manager.md` | ABC interfaces/models for context bundle, snapshots, memory tiers, embedding store search contract; stores are abstract (`Session/Project/Memory/Snapshot/Embedding/CacheStore`) | **Skeleton/contracts (M0); concrete impl not found** |
| FreeLLMAPI integration | `FREELLMAPI.md`, `packages/autopilot/src/cli/cmd/FreeLLMAPI.ts` | Configures local OpenAI-compatible gateway (`127.0.0.1:31415/v1`), sets model defaults, catalog fetch/use | **Implemented CLI/config flow; depends on external FreeLLMAPI** |
| VS Code extension | `sdks/vscode/src/extension.ts`, `sdks/vscode/package.json` | Thin launcher around `autopilot` CLI in terminal; prompt/file-reference forwarding | **Implemented (thin wrapper)** |
| ML-engineer skill/templates | `.autopilot/skills/ml-engineer/{SKILL.md,README.md,templates/*}` | Prompted skill + Python/React templates for ML app scaffolding | **Template/skill assets (not autonomous verified pipeline in core runtime)** |

### 4) Real end-to-end workflow (as evidenced)
- **User interaction:** TUI/CLI (`autopilot`, `run`, TUI commands) or IDE extension launching `autopilot --port ...` (`sdks/vscode/src/extension.ts`). Web/app/desktop packages exist but runtime flow not fully traced here.
- **Configuration/mode selection:** global/project config read/updated by CLI services (e.g. `local.ts`, `FreeLLMAPI.ts` use `Config.Service`/`Local.Service`). Modes: `cloud|local|hybrid` (`local.ts`, `docs/local-ai.md`).
- **Model/provider resolution:** provider catalog + local providers (`packages/llm`, `packages/local`) and router decisions (`packages/autopilot/src/router/router.ts`, `docs/local-ai.md` phases/roles). Cloud path intended unchanged when off (`docs/local-ai.md` principles).
- **Session execution:** agent definitions/permissions from `agent.ts`; session/runner/tooling under `packages/autopilot/src/session`, `src/tool` (structure present). Exact turn-by-turn orchestration across all modes not fully traced to a single “ML project generator” pipeline in this audit.
- **Local/offline path (designed/partly implemented):** Ollama daemon + AirLLM bridge concepts and code/packages (`docs/local-ai.md`, `packages/local`, `python/airllm/airllm_server.py`). AirLLM bridge serves OpenAI-compatible chat completions when running on CUDA host.
- **Context handling:** Context Manager specified as TS bridge + Python agent with graceful fallback to legacy assembly (`docs/context-manager.md`, `docs/local-ai.md` M4/M5 notes); Python side currently abstract contracts (`agents/context-manager/src/context_manager/*`).
- **Delivery/output:** CLI/TUI/server produce responses in-session; `generated_apps/` folder not present. No verified automatic packaging/export pipeline to `generated_apps` found.

### 5) LLM/model strategy (local/online/hybrid/fallback)
- **Online/cloud:** standard provider integrations in `packages/llm/src/providers/*` and `packages/autopilot/package.json` deps (`@ai-sdk/*`, OpenAI/Anthropic/Google/etc.).
- **FreeLLMAPI (gateway, “free-unlimited” style via external service):** `FREELLMAPI.md` + `FreeLLMAPI.ts` configure local gateway `http://127.0.0.1:31415/v1`, defaults `FreeLLMAPI/auto` and `FreeLLMAPI/auto`; can select specific upstream models (e.g. `agentrouter/gpt-5.6-sol`). **Depends on separately running/configured FreeLLMAPI and upstream accounts**.
- **Local (Ollama):** `local.ts` manages endpoint/mode/status; `packages/local/src/ollama-daemon.ts`, `packages/llm/src/providers/ollama.ts` exist. `docs/local-ai.md` states local mode uses only local role models.
- **Local (AirLLM):** `python/airllm/airllm_server.py` is OpenAI-compatible CUDA bridge; `packages/local/src/airllm-bridge.ts`, `packages/llm/src/providers/airllm.ts`, router roles reference planner/AirLLM in docs/code.
- **Hybrid/fallback:** `docs/local-ai.md` describes circuit-breaker + grace + auto-recover and role routing (some marked implemented milestones M2/M3/M6, others planned); `router.ts` implements mode-aware role/model decisions. End-to-end flaky-network fallback behavior **not runtime-verified** in this audit.

### 6) Memory system
- **Designed:** `docs/context-manager.md` and `docs/local-ai.md` describe session/project/memory stores, snapshots, ranking, optional embeddings via Ollama, graceful fallback.
- **Implemented (repo evidence):** `agents/context-manager` defines data models and abstract store/API contracts (`EmbeddingStore.search` signature exists in `core/store.py`) but **no concrete storage engine, vector DB, or persisted project-memory implementation found** in that package. `packages/autopilot/src` has no clear vector-memory subsystem found by grep (`vector|embedding|sqlite|faiss|chroma` mostly absent except incidental/db shell command).
- **Conclusion:** **persistent vector memory of past projects = NOT VERIFIED / not implemented as concrete store in audited code**.

### 7) Large models on low-memory machines (AirLLM / “200B on ~6GB RAM”)
- **Evidence present:** `python/airllm/airllm_server.py` loads models via `airllm.AutoModel` with layer-shard path/compression options and states “Model weights are split into layer-wise shards…”; requires CUDA GPU (`torch.cuda.is_available()` check). `README`/`docs/local-ai.md` describe AirLLM as planner/large-context option (CUDA-only).
- **Claim “200B parameter model can run on ~6 GB RAM”:** **no code/config/doc line found** specifying `200B` or `6 GB` in this repo. AirLLM library behavior not measured here.
- **Conclusion:** layer-wise offloading bridge **exists**; specific capacity/RAM figure **NOT VERIFIED**.

### 8) Hard numbers (source-only where stated)
| Metric | Value | Method / evidence |
|---|---:|---|
| Git commits (all, HEAD) | 15,174 | `git log --oneline --all \| Measure-Object -Line` |
| First commit | 2025-03-21 18:20:28 +0100 (`4b0ea68d7 initial`) | `git log --reverse --format=...` |
| Last commit | 2026-08-17 22:54:36 +0530 (`9235ded93 feat: add ml-engineer skill...`) | `git log -1 --format=...` |
| Tracked source files (selected code types, excl. common build/vendor dirs) | 3,273 | `git ls-files` filtered to `*.ts,tsx,js,jsx,mjs,py,rs,go,sql,nix` minus `node_modules/generated_apps/artifacts/dist/build/build-fixed/out/sdks/vscode/dist` |
| Tracked source files by type | `.ts` 2551, `.tsx` 605, `.sql` 89, `.py` 15, `.mjs` 5, `.js` 4, `.nix` 3, `.jsx` 1 | same command, grouped by extension |
| Lines of code (all languages) | **NOT VERIFIED (timed out)** | full line-sum over tracked source timed out during audit; rerun locally with `cloc`/`tokei` or a targeted script |
| CLI command source files (`packages/autopilot/src/cli/cmd/*.ts`) | 24 | directory listing |
| Built-in agent definitions in `agent.ts` | 9 entries (`build, plan, ask, debug, multitask, general, explore, compaction, title, summary`) | `packages/autopilot/src/agent/agent.ts` |
| Python AirLLM HTTP endpoints | 4 (`GET /health`, `GET /v1/models`, `POST /v1/chat/completions`, `POST /v1/embeddings`) | `python/airllm/airllm_server.py` decorators |
| Monorepo packages (`packages/*`) | 33 directories | `Get-ChildItem packages -Directory` |
| Automated tests count | **NOT VERIFIED** | many `test/` dirs and `*.test.*` files exist; no full test run/count executed in audit |

---

## (B) Claim verification table

| # | Claim | Status | Evidence / notes |
|---|---|---|---|
| 1 | CLI complete with 3 modes: local (Ollama), free-unlimited (FreeLLMAPI integration), and hybrid (online when network available, local fallback when offline) | **PARTIAL** | Modes `cloud|local|hybrid` implemented in CLI/config (`packages/autopilot/src/cli/cmd/local.ts:22,69-72`). FreeLLMAPI setup/use commands exist (`packages/autopilot/src/cli/cmd/FreeLLMAPI.ts`). `docs/local-ai.md` describes fallback/routing with some milestones marked implemented and others planned; “free-unlimited” depends on external FreeLLMAPI+upstreams, not guaranteed by this repo alone. End-to-end offline fallback not runtime-verified. |
| 2 | Installable globally via a single npm command | **PARTIAL** | `README.md` shows `npm i -g autopilot-ai@latest`. `packages/autopilot/package.json` has `bin.autopilot`; root/package naming private and repo URL (`repository.url` points to anomalyco/autopilot) are inconsistent with README branding. Actual published package/installability not verified from local repo. |
| 3 | FastAPI backend chosen so it can run on low-end devices | **NOT FOUND / CONTRADICTED** | Only FastAPI usage found is AirLLM bridge `python/airllm/airllm_server.py` (imports `fastapi`, `uvicorn`; 4 endpoints). No general product backend described as FastAPI for core app; core/server are TypeScript/Bun/Node monorepo packages. Low-end suitability claim not evidenced. |
| 4 | A 200B-parameter model can run on ~6 GB RAM using AirLLM layer-wise offloading | **NOT VERIFIED** | `airllm_server.py` uses `airllm.AutoModel`, layer shards/compression options and CUDA requirement; no “200B” or “6 GB RAM” figures found in code/docs. Performance/capacity untested here. |
| 5 | Multi-agent pipeline from user prompt (+ optional dataset) to structure, ML pipeline, code generation and final output automatically | **NOT FOUND / PARTIAL at best** | Built-in agent roles and prompts exist (`packages/autopilot/src/agent/agent.ts`); `.autopilot/skills/ml-engineer` provides templates/skill docs; `docs/local-ai.md` describes planned routing/handoff. No verified end-to-end autonomous “prompt/dataset → ML pipeline → packaged final output” product flow demonstrated in audited runtime code. |
| 6 | Persistent vector memory of past projects | **NOT FOUND** | `agents/context-manager` has abstract `EmbeddingStore.search` and memory/store contracts only (`agents/context-manager/src/context_manager/core/store.py`, `models.py`, `api.py`). No concrete DB/vector persistence implementation found. |
| 7 | VS Code-fork IDE and extension (state finished vs in progress) | **PARTIAL** | **Extension:** implemented thin VS Code extension (`sdks/vscode/src/extension.ts`, `package.json`) that runs `autopilot` CLI. **IDE fork:** no VS Code fork source tree found; `packages/desktop`/`packages/app` exist but are not a VS Code fork. Overall: **extension present; full IDE fork NOT FOUND.** |
| 8 | README and full code on GitHub | **PARTIAL** | `README.md` present with extensive install/usage text. `package.json` `repository.url` = `https://github.com/anomalyco/autopilot` while README/links reference `KaifBankapur/AP-v01` and `autopilot.ai`; local workspace is not a git repo at root but contains `.git` in `AP-v01` (this audit ran inside `AP-v01`). Public GitHub completeness/state **NOT VERIFIED** from local files alone. |

---

## (C) Poster content by section

### HEADER
**Project title options (choose 1):**
1. **AutoPilot: Local-First AI Coding Agent**
2. **AutoPilot ML: Hybrid CLI Agent for Low-Resource Development**
3. **AutoPilot: Offline-Capable Multi-Mode Coding Assistant**

**Tagline (≤12 words):** *Code with cloud, local, or hybrid AI from one CLI.*

### 01 PROBLEM STATEMENT (69 words)
AI coding assistants often require constant cloud access, paid APIs, and strong hardware, raising cost and privacy concerns. ML project setup remains manual and fragmented across tools. Developers on low-end or offline machines struggle to run capable models and maintain context across sessions. AutoPilot explores a unified, configurable agent workflow—CLI, integrations, and local-model bridges—to reduce cloud dependence while keeping development assistance practical.

### 02 OBJECTIVES (5 bullets)
- Enable CLI workflows with cloud, local, and hybrid model modes.
- Integrate local runtimes (Ollama/AirLLM bridge) for offline-capable assistance.
- Route tasks by role/phase using configurable execution policies.
- Preserve project context across turns, agents, and model switches.
- Package reusable tooling: commands, skills, and IDE extension integration.

### 03 METHODOLOGY (108 words)
User intent enters via CLI/TUI (or VS Code extension launching the CLI). Configuration selects mode (`cloud`, `local`, `hybrid`) and providers (e.g., FreeLLMAPI gateway or local endpoints). The execution router resolves candidate models/roles from config and availability. Built-in agents (`build`, `plan`, `ask`, `debug`, `multitask`, etc.) apply permissioned prompts and tools during a session. Local support includes an Ollama path and a Python FastAPI AirLLM bridge exposing OpenAI-compatible chat endpoints for CUDA-backed inference. Context-manager components define snapshot/ranking/memory contracts with fallback-oriented design, aiming to retain state across model or mode changes before responses are returned.

### 04 TECHNOLOGIES USED
- **Languages:** TypeScript/TSX, JavaScript, Python, SQL, Nix (tracked source mix: 2551 TS, 605 TSX, 89 SQL, 15 Py, 3 Nix, etc.; `git ls-files`).
- **Frameworks:** Bun/Node monorepo (`package.json`, `packages/autopilot`), SolidJS/OpenTUI ecosystem deps (`@opentui/*`, `solid-js`), Hono/SST-related packages in workspace, FastAPI + Uvicorn (AirLLM bridge, `python/airllm/airllm_server.py`).
- **AI & Models:** Vercel AI SDK providers (`@ai-sdk/*` in `packages/autopilot/package.json`), OpenAI-compatible routing, Ollama and AirLLM provider modules (`packages/llm/src/providers/ollama.ts`, `airllm.ts`), FreeLLMAPI gateway integration (`FREELLMAPI.md`, `FreeLLMAPI.ts`).
- **Database & Memory:** Drizzle/SQLite-oriented core tooling indicated (`@effect/sql-sqlite-bun`, `drizzle-*` in catalogs; `cli/cmd/db.ts` uses `sqlite3`), context-manager store contracts (abstract; no concrete vector DB found).
- **Tools & DevOps:** Git, Turbo, Oxlint, TypeScript/tsgo, Bun test, Husky, Docker/Nix/SST/patch configs present in repo.

### 05 SYSTEM FLOW DIAGRAM

```mermaid
flowchart LR
    A[User Prompt / CLI or IDE] --> B{Mode Select}
    B -->|cloud| C[Cloud Provider / FreeLLMAPI]
    B -->|local| D[Ollama / AirLLM Bridge]
    B -->|hybrid| E[Execution Router]
    E --> C
    E --> D
    C --> F[LLM Response Stream]
    D --> F
    F --> G[Agent + Tools + Permissions]
    G --> H[Session State]
    H --> I[Context Manager Hook/Fallback]
    I --> J[Code/Plan Output]
```

**Node labels (plain text):** User Prompt / CLI or IDE; Mode Select; Cloud Provider / FreeLLMAPI; Ollama / AirLLM Bridge; Execution Router; LLM Response Stream; Agent + Tools + Permissions; Session State; Context Manager Hook/Fallback; Code/Plan Output.

### 06 RESULTS AND OUTPUT

#### Key Numbers (verified)
| Metric | Value | Source |
|---|---:|---|
| Git commits (history in repo) | 15,174 | `git rev-list --count HEAD` / `git log --oneline --all` |
| Project history span | 2025-03-21 → 2026-08-17 | first/last commit timestamps (`git log`) |
| Tracked source files (filtered code set) | 3,273 | `git ls-files` filtered (ts/tsx/js/jsx/mjs/py/rs/go/sql/nix, excl. vendor/build dirs) |
| Built-in agent definitions | 9 (`build, plan, ask, debug, multitask, general, explore, compaction, title, summary`) | `packages/autopilot/src/agent/agent.ts` |
| CLI command modules | 24 files in `packages/autopilot/src/cli/cmd/` | directory listing |
| AirLLM bridge endpoints | 4 | `python/airllm/airllm_server.py` (`/health`, `/v1/models`, `/v1/chat/completions`, `/v1/embeddings`) |

#### Screenshots to capture (4–6)
1. **CLI help & branding:** run `autopilot --help` (or `bun run --conditions=browser ./src/index.ts --help` in `packages/autopilot`) showing command list/logo.
2. **Mode status:** run `autopilot local status` to show mode, Ollama endpoint/running state, and installed model summary.
3. **FreeLLMAPI config/catalog:** run `autopilot FreeLLMAPI status` and/or `autopilot FreeLLMAPI models` (requires FreeLLMAPI running) showing gateway and model/combo counts.
4. **VS Code extension in action:** open VS Code, trigger `Open Autopilot` (`Ctrl+Esc`) and capture split terminal running `autopilot --port <port>`.
5. **AirLLM bridge health (if CUDA host available):** start `python python/airllm/airllm_server.py --model <hf_id>` and capture `GET /health` JSON response (or startup log showing `/health` fields).
6. **Agent/session UI view:** launch TUI (`autopilot` with no args) and capture session sidebar/agent indicator (e.g. build/plan/ask modes) if environment allows.

#### Performance measurements (actual vs how to measure)
- **Safely run now (no heavy model required):** CLI startup/help time — e.g. PowerShell `Measure-Command { autopilot --help | Out-Null }` (if installed) or from source in `packages/autopilot`. **NOT RECORDED in this audit** (binary/runtime not benchmarked here).
- **Memory footprint (idle CLI/TUI):** launch process and sample RSS via Task Manager / `Get-Process autopilot | Select WorkingSet64`. **NOT RUN.**
- **Generation latency/end-to-end response:** run `autopilot run "Reply with exactly OK" --auto` with a configured provider (FreeLLMAPI/Ollama/cloud) and time it. **NOT RUN** (requires configured live provider/network/model).
- **AirLLM throughput/VRAM/RAM usage:** on CUDA machine start `airllm_server.py`, send `/v1/chat/completions` request, monitor `nvidia-smi` and process memory. **NOT RUN** (no CUDA/GPU validation in this audit; bridge requires CUDA per code).

### 07 CONCLUSION (59 words)
This audit finds a large TypeScript monorepo delivering a configurable AI coding CLI with agent definitions, local/hybrid mode plumbing, FreeLLMAPI integration, and an AirLLM FastAPI bridge. Several ambitious claims are partial or unverified: no concrete vector-memory store, no general FastAPI product backend, and no proven end-to-end ML auto-generation pipeline. Strongest value is extensible local/cloud agent infrastructure.

### 08 FUTURE SCOPE (based on gaps/TODOs/partials)
- Implement concrete context-manager stores, snapshots, and vector retrieval backend.
- Validate and harden automatic cloud-to-local fallback with reproducible tests.
- Complete hybrid role routing and planner-coder handoff across real workloads.
- Benchmark AirLLM memory/latency on supported GPUs; document verified limits.
- Deliver a verified end-to-end “prompt to packaged ML project” workflow.

---

## (D) Win factors

### 5 unique selling points (evidence-backed)
1. **Three-mode configuration model (cloud/local/hybrid):** explicit mode handling in `packages/autopilot/src/cli/cmd/local.ts` and design in `docs/local-ai.md`.
2. **Local runtime integration points:** Ollama daemon/bridge modules (`packages/local`) and OpenAI-compatible AirLLM FastAPI bridge (`python/airllm/airllm_server.py`).
3. **Permissioned multi-agent presets:** 9 built-in agent entries with distinct modes/permissions/prompts in `packages/autopilot/src/agent/agent.ts`.
4. **Gateway-based model unification via FreeLLMAPI:** CLI can configure `FreeLLMAPI` provider and defaults (`packages/autopilot/src/cli/cmd/FreeLLMAPI.ts`, `FREELLMAPI.md`).
5. **Editor integration without IDE fork:** VS Code extension launches and drives the CLI in-terminal (`sdks/vscode/src/extension.ts`).

### Comparison table (factual/fair; AutoPilot = verified only)
| Aspect | AutoPilot (this repo, verified) | Cursor | GitHub Copilot | Continue |
|---|---|---|---|---|
| Offline use | **Partial/design & local hooks:** local mode + Ollama/AirLLM bridge code/docs exist; end-to-end offline capability not fully verified here | Primarily cloud-connected product (publicly known) | Primarily cloud-connected service (publicly known) | Supports local models/providers via configuration (well-known public capability) |
| Cost | **Not verifiable from repo:** open-source codebase; FreeLLMAPI/external providers may have separate costs | Commercial subscription/product tiers (public) | Commercial subscription/product tiers (public) | Open-source core; model/provider costs vary (public) |
| Privacy | **Potentially improved in local mode** if fully local providers are used (architecture supports local endpoints); not audited end-to-end | Cloud processing involved in typical use (public) | Cloud processing involved in typical use (public) | Can run with local/self-hosted models for higher privacy (public) |
| Low-end hardware support | **Unverified claim:** AirLLM bridge exists (CUDA, layer sharding) but no verified low-RAM benchmarks in repo | Generally relies on remote/cloud inference (public) | Generally relies on remote/cloud inference (public) | Depends on chosen local model/hardware (public) |
| ML-project automation | **Not verified as end-to-end:** agent system and ML-engineer templates exist; no proven full prompt→ML pipeline automation | General coding assistant, not specialized ML-project generator (public) | General coding assistant, not specialized ML-project generator (public) | General coding assistant framework (public) |
| Open source | **Repository contains source and MIT license (`LICENSE`, `package.json`)**; distribution/public repo status partially unverified | Proprietary/closed-source product (public) | Proprietary service/extensions (public) | Open source (public) |

### 15-word elevator pitch
Configurable CLI coding agent unifying cloud and local models with permissioned agents and IDE integration.

### 10 likely viva/judge questions with strong answers
1. **Q: Is this an original product or based on prior work?**  
   **A:** The repo states “Autopilot is based on [sst/opencode]” (`README.md`, Acknowledgements) and contains monorepo/package structure consistent with that lineage. My audit treats current implemented behavior in this workspace as the evidence base.
2. **Q: What are the actual execution modes?**  
   **A:** CLI/local config supports `cloud`, `local`, and `hybrid` (`packages/autopilot/src/cli/cmd/local.ts`). FreeLLMAPI is a separate provider integration command (`FreeLLMAPI.ts`), not a fourth runtime mode enum in that command.
3. **Q: Does “hybrid” guarantee offline fallback?**  
   **A:** The design in `docs/local-ai.md` describes circuit-breaker fallback and recovery, and router/mode logic exists, but I did not runtime-verify flaky-network failover in this audit; treat automatic fallback guarantees as **PARTIAL/NOT VERIFIED**.
4. **Q: Where is the FastAPI backend?**  
   **A:** FastAPI is used in `python/airllm/airllm_server.py` as an OpenAI-compatible bridge for AirLLM (`/health`, `/v1/models`, `/v1/chat/completions`, `/v1/embeddings`). I did not find a separate FastAPI backend serving the whole product.
5. **Q: Can it really run a 200B model on 6 GB RAM?**  
   **A:** The bridge uses AirLLM layer-shard loading concepts, but the repo contains no verified 200B/6GB benchmark. This specific claim is **NOT VERIFIED**; it must be measured on target hardware.
6. **Q: What memory system persists past projects?**  
   **A:** `agents/context-manager` defines abstract stores/APIs (including embedding search signatures) but no concrete persistent vector DB implementation was found. Persistent cross-project vector memory is **NOT FOUND** in audited code.
7. **Q: How do users install and run it?**  
   **A:** README documents install options including `npm i -g autopilot-ai@latest` and a curl installer, and the CLI can be run as `autopilot` (TUI by default) or subcommands like `run`, `local`, `FreeLLMAPI`. Package publication/install was not independently verified here.
8. **Q: Is there a VS Code-fork IDE?**  
   **A:** A VS Code **extension** exists (`sdks/vscode/src/extension.ts`) that launches the CLI in a terminal. I found no VS Code fork source tree; desktop/web app packages exist separately.
9. **Q: What is the multi-agent capability today?**  
   **A:** `packages/autopilot/src/agent/agent.ts` defines multiple built-in agents (e.g. `build`, `plan`, `ask`, `debug`, `multitask`, `general`, `explore`) with permissions and prompts. This is agent-role capability; a fully automatic dataset-to-ML-product pipeline was not verified.
10. **Q: What evidence supports project scale and maturity?**  
   **A:** Git history shows 15,174 commits from 2025-03-21 to 2026-08-17, a 33-package monorepo, 3,273 tracked source files in the filtered set, and substantial provider/CLI/router/local integration code. Feature completeness still varies by subsystem.

---

## (E) Viva Q&A
(See section D, “10 likely viva/judge questions…” for the required Q&A set.)

---

## (F) Things I must measure or fill in myself

### Must measure (not verified in this audit)
1. **Source LOC by language (authoritative):** run `cloc . --exclude-dir=node_modules,.git,venv,.venv,generated_apps,logs,memory_data,test_memory,dist,build,build-fixed,out,.next,artifacts` or `tokei` and record totals.
2. **Total automated tests:** run package test suites (e.g. `bun test` in relevant packages per repo conventions) and count passing tests/files.
3. **Installability proof:** on a clean machine/VM run `npm i -g autopilot-ai@latest` (and/or documented install script), then `autopilot --version` and capture output.
4. **Runtime mode behavior:** configure Ollama/FreeLLMAPI and verify `cloud/local/hybrid` transitions and offline fallback (disconnect network mid-request) with logs/screens.
5. **AirLLM claim validation:** on CUDA-capable host, load target models via `python/airllm/airllm_server.py`, measure VRAM/RAM/latency; specifically test any “200B on ~6GB RAM” assertion with exact model/config.
6. **End-to-end ML pipeline claim:** demonstrate (or refute) prompt + optional dataset → generated project artifacts automatically; document commands, inputs, outputs, and time.
7. **API endpoint inventory (full product):** if HTTP server is used beyond AirLLM bridge, enumerate routes from `packages/server`/`packages/autopilot/src/server` with a route dump or grep summary.
8. **Public repo/readme parity:** confirm canonical GitHub repository URL, latest README, releases, and license visibility online.

### Gaps/contradictions to disclose honestly on poster
- Repo is a monorepo/fork lineage (acknowledges `sst/opencode`), not a greenfield “AutoPilot ML” backend stack.
- No `backend/` directory; FastAPI is limited to AirLLM bridge.
- Persistent vector memory and full context-manager implementation appear as contracts/design, not completed storage.
- “Free-unlimited” depends on external FreeLLMAPI and upstream providers, not intrinsic to this codebase alone.
- “VS Code-fork IDE” not evidenced; extension exists.

### Suggested commands to fill gaps quickly
```powershell
# LOC (install cloc or tokei first)
cloc . --exclude-dir=node_modules,.git,venv,.venv,generated_apps,logs,memory_data,test_memory,dist,build,build-fixed,out,.next,artifacts

# CLI sanity (from source)
cd packages\autopilot
bun run --conditions=browser ./src/index.ts --help
bun run --conditions=browser ./src/index.ts local status

# AirLLM bridge (CUDA machine only)
python ..\..\python\airllm\airllm_server.py --model <HF_MODEL_ID> --port 8766
# then GET http://127.0.0.1:8766/health
```
