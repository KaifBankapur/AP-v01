import { describe, expect, test } from "bun:test"
import { Schema } from "effect"
import { ConfigLocal } from "@autopilot-ai/core/v1/config/local"
import { ExecutionRouter } from "@autopilot-ai/core/execution/router"

describe("ConfigLocal execution schema", () => {
  test("open role record decodes ordered preferences", () => {
    const input = {
      planner: { preferred: ["airllm", "claude-sonnet-4"] },
      coder: { preferred: ["qwen2.5-coder:7b", "claude-sonnet-4"] },
      reviewer: { preferred: ["claude-sonnet-4"] },
    }
    const execution = Schema.decodeUnknownSync(ConfigLocal.Execution)(input)
    expect(execution.planner?.preferred).toEqual(["airllm", "claude-sonnet-4"])
    expect(execution.coder?.preferred?.[0]).toBe("qwen2.5-coder:7b")
  })

  test("unknown roles are allowed (future-proof /god)", () => {
    const input = { architect: { preferred: ["airllm"] }, documentation: { preferred: ["gemini-2.5-pro"] } }
    const execution = Schema.decodeUnknownSync(ConfigLocal.Execution)(input)
    expect(execution.architect?.preferred).toEqual(["airllm"])
    expect(execution.documentation?.preferred).toEqual(["gemini-2.5-pro"])
  })

  test("Info embeds execution and defaults planner to airllm", () => {
    const info = Schema.decodeUnknownSync(ConfigLocal.Info)({
      mode: "hybrid",
      execution: { planner: { preferred: ["airllm", "claude-sonnet-4"] } },
    })
    expect(info.mode).toBe("hybrid")
    expect(info.execution?.planner?.preferred).toEqual(["airllm", "claude-sonnet-4"])
    expect(ConfigLocal.defaults.execution?.planner?.preferred).toEqual(["airllm"])
  })

  test("legacy config without execution still decodes (backward compatible)", () => {
    const info = Schema.decodeUnknownSync(ConfigLocal.Info)({ enabled: true, roles: { planner: "airllm" } })
    expect(info.enabled).toBe(true)
    expect(info.roles?.planner).toBe("airllm")
    expect(info.execution).toBeUndefined()
  })
})

describe("ExecutionRouter.decide", () => {
  const claude = { providerID: "anthropic", modelID: "claude-sonnet-4", available: true, local: false }
  const qwen = { providerID: "ollama", modelID: "qwen2.5-coder:7b", available: true, local: true }
  const llama = { providerID: "ollama", modelID: "llama3.2:3b", available: true, local: true }
  const airllm = { providerID: "airllm", modelID: "airllm-70b", available: true, local: true }

  test("cloud mode is identity passthrough", () => {
    const d = ExecutionRouter.decide({
      mode: "cloud",
      role: "coder",
      preferred: [],
      candidates: [qwen, claude],
      requested: { providerID: "anthropic", modelID: "claude-sonnet-4" },
    })
    expect(d.tag).toBe("selected")
    if (d.tag === "selected") {
      expect(d.providerID).toBe("anthropic")
      expect(d.modelID).toBe("claude-sonnet-4")
      expect(d.reason).toContain("unchanged")
    }
  })

  test("local mode selects from preferred list", () => {
    const d = ExecutionRouter.decide({
      mode: "local",
      role: "coder",
      preferred: ["ollama/qwen2.5-coder:7b"],
      candidates: [claude, qwen],
    })
    expect(d.tag).toBe("selected")
    if (d.tag === "selected") expect(d.modelID).toBe("qwen2.5-coder:7b")
  })

  test("local mode rejects a requested cloud model", () => {
    const d = ExecutionRouter.decide({
      mode: "local",
      role: "coder",
      preferred: [],
      candidates: [qwen],
      requested: { providerID: "anthropic", modelID: "claude-sonnet-4" },
    })
    expect(d.tag).toBe("unavailable")
    if (d.tag === "unavailable") expect(d.reason).toContain("local mode")
  })

  test("local planner: airllm unavailable and no configured fallback errors", () => {
    const d = ExecutionRouter.decide({
      mode: "local",
      role: "planner",
      preferred: ["airllm"],
      candidates: [qwen],
      isPlanner: true,
    })
    expect(d.tag).toBe("unavailable")
    if (d.tag === "unavailable") expect(d.reason).toContain("planner")
  })

  test("local planner: configured local fallback is used and indicated", () => {
    const d = ExecutionRouter.decide({
      mode: "local",
      role: "planner",
      preferred: ["airllm", "ollama/qwen2.5-coder:14b"],
      candidates: [airllm, qwen],
      isPlanner: true,
    })
    // airllm first, qwen14b missing -> falls to mode default in local (qwen7b)
    expect(d.tag).toBe("selected")
    if (d.tag === "selected") expect(d.reason).toContain("preferred")
  })

  test("hybrid planner: airllm unavailable -> configured cloud fallback", () => {
    const d = ExecutionRouter.decide({
      mode: "hybrid",
      role: "planner",
      preferred: ["airllm", "claude-sonnet-4"],
      candidates: [qwen, claude],
      isPlanner: true,
    })
    expect(d.tag).toBe("selected")
    if (d.tag === "selected") expect(d.modelID).toBe("claude-sonnet-4")
  })

  test("hybrid default prefers cloud, falls back to local", () => {
    const preferCloud = ExecutionRouter.decide({
      mode: "hybrid",
      role: "coder",
      preferred: [],
      candidates: [qwen, claude],
      hybridDefault: "prefer-cloud",
    })
    expect(preferCloud.tag).toBe("selected")
    if (preferCloud.tag === "selected") expect(preferCloud.providerID).toBe("anthropic")

    const preferLocal = ExecutionRouter.decide({
      mode: "hybrid",
      role: "coder",
      preferred: [],
      candidates: [claude, qwen],
      hybridDefault: "prefer-local",
    })
    expect(preferLocal.tag).toBe("selected")
    if (preferLocal.tag === "selected") expect(preferLocal.providerID).toBe("ollama")
  })

  test("bare provider and bare model refs resolve", () => {
    const byProvider = ExecutionRouter.decide({
      mode: "hybrid",
      role: "coder",
      preferred: ["ollama"],
      candidates: [claude, qwen, llama],
    })
    expect(byProvider.tag).toBe("selected")
    if (byProvider.tag === "selected") expect(byProvider.providerID).toBe("ollama")

    const byModel = ExecutionRouter.decide({
      mode: "hybrid",
      role: "coder",
      preferred: ["qwen2.5-coder:7b"],
      candidates: [claude, qwen],
    })
    expect(byModel.tag).toBe("selected")
    if (byModel.tag === "selected") expect(byModel.modelID).toBe("qwen2.5-coder:7b")
  })

  test("legacy roles ref is honored when no preferred list", () => {
    const d = ExecutionRouter.decide({
      mode: "local",
      role: "coder",
      preferred: [],
      legacy: "ollama/qwen2.5-coder:7b",
      candidates: [qwen],
    })
    expect(d.tag).toBe("selected")
    if (d.tag === "selected") expect(d.reason).toContain("legacy")
  })

  test("local mode never invents a fallback when the configured preference is cloud-only", () => {
    const d = ExecutionRouter.decide({
      mode: "local",
      role: "coder",
      preferred: ["claude-sonnet-4"],
      candidates: [claude, qwen],
    })
    expect(d.tag).toBe("unavailable")
    if (d.tag === "unavailable") expect(d.reason).toContain("no configured preference is available")
  })
})
