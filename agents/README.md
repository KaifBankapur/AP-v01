# Agents

Dedicated home for every AutoPilot agent. Each subfolder is a self-contained
agent package with its own interfaces, lifecycle, and tests.

Agents orchestrate context and roles only. They never rewrite business logic —
the core session runner, provider, and tool systems stay untouched.

## Current agents

| Agent | Language | Mode availability | Status |
| --- | --- | --- | --- |
| [`context-manager`](./context-manager/) | Python | cloud / local / hybrid | skeleton (M0) — implementation M4/M5 |

## Planned agents

The Model Router assigns models to the following **roles**. They are role
configurations over the existing session runner (no separate processes), and
they read all context from the Context Manager:

| Role | Primary model (default) | Purpose |
| --- | --- | --- |
| `planner` | AirLLM high-parameter | Planning, architecture, implementation plans, large-context reasoning |
| `coder` | Ollama code model | Code generation, fast fixes, repetitive edits |
| `reviewer` | Ollama code model | Review of plans/diffs (optional pass) |
| `debugger` | coder model | Error investigation and fixes |
| `memory` | context-manager | Digest/compression, memory tiers (part of Context Manager) |

## Adding an agent

1. Create `agents/<name>/` with the package, a README, and tests.
2. Add it to the table above.
3. Wire context through the Context Manager (`get_context`), never a private
   isolated context.
