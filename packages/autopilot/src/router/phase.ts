export * as RouterPhase from "./phase"

export type Phase = "planner" | "coder"

/**
 * Lightweight intent signals for auto phase detection (see `docs/local-ai.md`).
 * A turn is a planning turn when the user prompt asks for planning, design,
 * architecture, or a decomposition of work; everything else (implementation,
 * fixes, questions) is a coding turn. Pure and deterministic so the router's
 * auto mode is testable without a session.
 */
const PLANNER_INTENT =
  /\b(planning|plan(?:ned|s)?|design|architecture|architectural|roadmap|strategy|strategic|approach|feasibility|scope|outline|blueprint|milestone|specification|technical design|design doc|implementation plan|implement in steps|step[ -]by[ -]step|break[ -]?down|high[ -]level)\b(?<!\b(?:the|a|an|this|that)\splan)/i

export function detectPhase(promptText: string): Phase {
  if (PLANNER_INTENT.test(promptText)) return "planner"
  return "coder"
}
