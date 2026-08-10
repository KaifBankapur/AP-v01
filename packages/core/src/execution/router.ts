export * as ExecutionRouter from "./router"

/**
 * Pure execution-router decision logic. The single routing authority shared by
 * every execution stack (V1 `SessionPrompt`, V2 `SessionRunner`). It decides
 * where a phase executes (provider + model) and never touches prompts, business
 * logic, or inference.
 *
 * Cloud mode is identity passthrough: the caller's chosen model is returned
 * unchanged so existing cloud behaviour is byte-for-byte preserved. Local and
 * hybrid modes walk an ordered preference list (`config.local.execution`) and
 * pick the first healthy eligible candidate. Preferences are never invented at
 * runtime; an exhausted list is a typed `unavailable` decision. Every decision
 * carries a traceable `plan` for explainability.
 *
 * @module
 */

export type Mode = "cloud" | "local" | "hybrid"

/** Local engine providers the router treats as in-mode candidates for local/hybrid modes. */
export const LOCAL_PROVIDERS: ReadonlySet<string> = new Set(["ollama", "airllm"])

/** A model that the router may select, with availability + mode eligibility. */
export interface CandidateModel {
  readonly providerID: string
  readonly modelID: string
  /** Provider reachable and the model present/loadable. */
  readonly available: boolean
  /** True when this provider is a local engine (Ollama, AirLLM). */
  readonly local: boolean
}

export interface RouterInput {
  readonly mode: Mode
  /** Explicitly requested model (user/model-selector or session default). */
  readonly requested?: { readonly providerID: string; readonly modelID: string }
  /** Ordered preference refs for the role; empty uses legacy then mode default. */
  readonly preferred: readonly string[]
  /** Legacy single ref (`config.local.roles.<role>`). */
  readonly legacy?: string
  /** Candidates the refs resolve against. */
  readonly candidates: readonly CandidateModel[]
  /** Hybrid default ordering when no preference is configured. */
  readonly hybridDefault?: "prefer-cloud" | "prefer-local"
  readonly role: string
  /** Planner roles surface a dedicated reason; the AirLLM-preferred policy is caller-owned. */
  readonly isPlanner?: boolean
}

export interface PlanStep {
  readonly ref: string
  readonly status: "selected" | "unavailable"
  readonly detail: string
}

export type Decision =
  | {
      readonly tag: "selected"
      readonly role: string
      readonly providerID: string
      readonly modelID: string
      readonly plan: readonly PlanStep[]
      readonly reason: string
    }
  | {
      readonly tag: "unavailable"
      readonly role: string
      readonly plan: readonly PlanStep[]
      readonly reason: string
    }

/** Resolve one ref (provider/model, bare provider, or bare model) against candidates. */
export function resolveRef(ref: string, candidates: readonly CandidateModel[]): CandidateModel | undefined {
  const trimmed = ref.trim()
  if (!trimmed) return undefined
  if (trimmed.includes("/")) {
    const [providerID, ...rest] = trimmed.split("/")
    const modelID = rest.join("/")
    return candidates.find((c) => c.providerID === providerID && c.modelID === modelID && c.available)
  }
  const byProvider = candidates.find((c) => c.providerID === trimmed && c.available)
  if (byProvider) return byProvider
  return candidates.find((c) => c.modelID === trimmed && c.available)
}

/** Execute one decision against the candidate set. Pure and synchronous. */
export function decide(input: RouterInput): Decision {
  const plan: PlanStep[] = []

  const eligible =
    input.mode === "local"
      ? input.candidates.filter((c) => c.local && c.available)
      : input.candidates.filter((c) => c.available)

  /** Record one step of the walk; returns the matched candidate when selected. */
  const record = (ref: string, overrides?: { selected?: CandidateModel; detail?: string }): CandidateModel | undefined => {
    const candidate = overrides?.selected ?? resolveRef(ref, eligible)
    if (!candidate) {
      plan.push({ ref, status: "unavailable", detail: overrides?.detail ?? "no healthy provider/model" })
      return undefined
    }
    plan.push({ ref, status: "selected", detail: overrides?.detail ?? `${candidate.providerID}/${candidate.modelID}` })
    return candidate
  }

  if (input.mode === "cloud") {
    const target = input.requested ?? eligible[0]
    if (!target) return { tag: "unavailable", role: input.role, plan, reason: "no model available" }
    plan.push({ ref: `${target.providerID}/${target.modelID}`, status: "selected", detail: "cloud passthrough" })
    return {
      tag: "selected",
      role: input.role,
      providerID: target.providerID,
      modelID: target.modelID,
      plan,
      reason: `cloud mode: unchanged (${target.providerID}/${target.modelID})`,
    }
  }

  // Explicit user request wins when eligible in the current mode.
  if (input.requested) {
    const reqRef = `${input.requested.providerID}/${input.requested.modelID}`
    const match = record(reqRef, { detail: "user-selected model" })
    if (match) {
      return {
        tag: "selected",
        role: input.role,
        providerID: match.providerID,
        modelID: match.modelID,
        plan,
        reason: `user-selected model (${match.providerID}/${match.modelID})`,
      }
    }
    if (input.mode === "local") {
      return {
        tag: "unavailable",
        role: input.role,
        plan,
        reason: "requested model is not eligible in local mode (cloud requests are rejected; use an Ollama/AirLLM model or switch to hybrid)",
      }
    }
  }

  // Ordered preference list — never invented.
  for (const ref of input.preferred) {
    const candidate = record(ref)
    if (candidate) {
      return {
        tag: "selected",
        role: input.role,
        providerID: candidate.providerID,
        modelID: candidate.modelID,
        plan,
        reason: `role "${input.role}": ${candidate.providerID}/${candidate.modelID} (preferred)`,
      }
    }
  }

  // Legacy single role ref for backward compatibility.
  if (input.legacy) {
    const candidate = record(input.legacy)
    if (candidate) {
      return {
        tag: "selected",
        role: input.role,
        providerID: candidate.providerID,
        modelID: candidate.modelID,
        plan,
        reason: `role "${input.role}": ${candidate.providerID}/${candidate.modelID} (legacy roles config)`,
      }
    }
  }

  // Mode default only applies when nothing was configured — a configured but
  // exhausted preference list is a typed error, never an invented fallback.
  const configured = input.preferred.length > 0 || Boolean(input.legacy)
  if (configured) {
    return {
      tag: "unavailable",
      role: input.role,
      plan,
      reason: input.isPlanner
        ? "no planning model available: AirLLM unavailable and no configured planner fallback"
        : `role "${input.role}": no configured preference is available`,
    }
  }

  if (input.mode === "local") {
    if (input.isPlanner) {
      return {
        tag: "unavailable",
        role: input.role,
        plan,
        reason:
          "no planning model in local mode: AirLLM unavailable and no configured planner fallback (configure execution.planner.preferred)",
      }
    }
    const local = eligible[0]
    if (local) {
      record(`${local.providerID}/${local.modelID}`, { selected: local, detail: "local-mode default" })
      return {
        tag: "selected",
        role: input.role,
        providerID: local.providerID,
        modelID: local.modelID,
        plan,
        reason: `role "${input.role}": ${local.providerID}/${local.modelID} (local-mode default)`,
      }
    }
    return {
      tag: "unavailable",
      role: input.role,
      plan,
      reason: input.isPlanner
        ? "no planning model available: AirLLM unavailable and no configured planner fallback"
        : "no local model available (Ollama unreachable or no models installed)",
    }
  }

  // Hybrid: prefer cloud, fall back to local, per hybridDefault.
  const order = [...eligible].sort(input.hybridDefault === "prefer-local" ? cloudLast : cloudFirst)
  const hybrid = order[0]
  if (hybrid) {
    record(`${hybrid.providerID}/${hybrid.modelID}`, { selected: hybrid, detail: "hybrid-mode default" })
    return {
      tag: "selected",
      role: input.role,
      providerID: hybrid.providerID,
      modelID: hybrid.modelID,
      plan,
      reason: `role "${input.role}": ${hybrid.providerID}/${hybrid.modelID} (hybrid-mode default)`,
    }
  }
  return { tag: "unavailable", role: input.role, plan, reason: "no eligible provider available in hybrid mode" }
}

function cloudFirst(a: CandidateModel, b: CandidateModel): number {
  return Number(a.local) - Number(b.local)
}

function cloudLast(a: CandidateModel, b: CandidateModel): number {
  return Number(b.local) - Number(a.local)
}
