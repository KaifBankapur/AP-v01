# Context Manager Agent

The single source of truth for all context across AutoPilot: conversation,
project, codebase, execution, agent, planning, model, retrieval, memory, and
tool context. Orchestration only — it never plans, codes, or owns business
logic.

- **Model independent** — cloud, AirLLM, Ollama, and future providers receive
  identical structured context. The model never knows where context came from.
- **Agent independent** — planner, coder, reviewer, debugger, and memory roles
  all request context here; there is no direct agent-to-agent communication.
- **Available in every mode** — cloud, local, and hybrid.

See the interface in `src/context_manager/api.py` and data models in
`src/context_manager/models.py`. The async HTTP service, stores, indexers,
ranking, compression, snapshots, and sync are implemented in M4/M5 (see
`../../docs/context-manager.md`).
