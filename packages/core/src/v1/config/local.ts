export * as ConfigLocal from "./local"

import { Schema } from "effect"
import { NonNegativeInt, PositiveInt } from "../../schema"

export const Mode = Schema.Literals(["cloud", "local", "hybrid"])
export type Mode = typeof Mode.Type

export const ModelRef = Schema.String
export type ModelRef = typeof ModelRef.Type

export const Compression = Schema.Literals(["none", "4bit", "8bit"])
export type Compression = typeof Compression.Type

/** Ollama daemon configuration. The endpoint defaults to the local Ollama daemon. */
export class Ollama extends Schema.Class<Ollama>("Config.Local.Ollama")({
  endpoint: Schema.String.pipe(Schema.optional),
  autoStart: Schema.Boolean.pipe(Schema.optional),
  keepAliveSeconds: PositiveInt.pipe(Schema.optional),
  numThread: PositiveInt.pipe(Schema.optional),
  ramLimitMb: PositiveInt.pipe(Schema.optional),
  vramLimitMb: PositiveInt.pipe(Schema.optional),
}) {}

/** AirLLM bridge configuration. `managed` enables the bundled Python bridge lifecycle. */
export class AirLLM extends Schema.Class<AirLLM>("Config.Local.AirLLM")({
  endpoint: Schema.String.pipe(Schema.optional),
  managed: Schema.Boolean.pipe(Schema.optional),
  model: ModelRef.pipe(Schema.optional),
  compression: Compression.pipe(Schema.optional),
  context: PositiveInt.pipe(Schema.optional),
  pythonBin: Schema.String.pipe(Schema.optional),
  gpu: NonNegativeInt.pipe(Schema.optional),
  cpuThreads: PositiveInt.pipe(Schema.optional),
  ramLimitMb: PositiveInt.pipe(Schema.optional),
  vramLimitMb: PositiveInt.pipe(Schema.optional),
}) {}

/** Ordered preference list for one execution role. Empty means the mode default applies. */
export class ExecutionRole extends Schema.Class<ExecutionRole>("Config.Local.ExecutionRole")({
  preferred: Schema.Array(ModelRef).pipe(Schema.optional),
}) {}

/**
 * Open-ended role → ordered model preference list for local/hybrid routing. The
 * router walks each list and picks the first healthy provider/model, so adding a
 * provider (or `/god`) never requires router changes. Absent roles fall back to
 * legacy `roles` then mode semantics.
 */
export const Execution = Schema.Record(Schema.String, ExecutionRole)
export type Execution = typeof Execution.Type

/** Legacy fixed role model assignment. Kept for backward compatibility; `execution` wins when present. */
export class Roles extends Schema.Class<Roles>("Config.Local.Roles")({
  planner: ModelRef.pipe(Schema.optional),
  coder: ModelRef.pipe(Schema.optional),
  reviewer: ModelRef.pipe(Schema.optional),
}) {}

/** Flaky-network-safe fallback policy. A single failure never switches providers. */
export class Fallback extends Schema.Class<Fallback>("Config.Local.Fallback")({
  enabled: Schema.Boolean.pipe(Schema.optional),
  graceMs: PositiveInt.pipe(Schema.optional),
  minFailures: PositiveInt.pipe(Schema.optional),
  windowMs: PositiveInt.pipe(Schema.optional),
  onAuthFailure: Schema.Boolean.pipe(Schema.optional),
  autoRecover: Schema.Boolean.pipe(Schema.optional),
  probeIntervalMs: PositiveInt.pipe(Schema.optional),
  recoverStableMs: PositiveInt.pipe(Schema.optional),
}) {}

export class Routing extends Schema.Class<Routing>("Config.Local.Routing")({
  auto: Schema.Boolean.pipe(Schema.optional),
  hybrid: Schema.Boolean.pipe(Schema.optional),
  fallback: Fallback.pipe(Schema.optional),
}) {}

export class Limits extends Schema.Class<Limits>("Config.Local.Limits")({
  maxContextTokens: NonNegativeInt.pipe(Schema.optional),
  maxOutputTokens: NonNegativeInt.pipe(Schema.optional),
}) {}

/** Context Manager Agent configuration. Available in every mode. */
export class ContextManager extends Schema.Class<ContextManager>("Config.Local.ContextManager")({
  enabled: Schema.Boolean.pipe(Schema.optional),
  endpoint: Schema.String.pipe(Schema.optional),
  autoStart: Schema.Boolean.pipe(Schema.optional),
  maxContextTokens: NonNegativeInt.pipe(Schema.optional),
  snapshotInterval: PositiveInt.pipe(Schema.optional),
  trace: Schema.Boolean.pipe(Schema.optional),
}) {}

export class Info extends Schema.Class<Info>("Config.Local")({
  mode: Mode.pipe(Schema.optional),
  enabled: Schema.Boolean.pipe(Schema.optional),
  ollama: Ollama.pipe(Schema.optional),
  airllm: AirLLM.pipe(Schema.optional),
  roles: Roles.pipe(Schema.optional),
  execution: Execution.pipe(Schema.optional),
  routing: Routing.pipe(Schema.optional),
  limits: Limits.pipe(Schema.optional),
  contextManager: ContextManager.pipe(Schema.optional),
}) {}

/** Documented defaults applied by the resolver when a field is absent. */
export const defaults: Info = {
  mode: "cloud",
  enabled: false,
  ollama: {
    endpoint: "http://127.0.0.1:11434",
    autoStart: true,
    keepAliveSeconds: 300,
  },
  airllm: {
    managed: true,
    compression: "none",
  },
  execution: {
    planner: {
      preferred: ["airllm"],
    },
  },
  routing: {
    auto: false,
    hybrid: false,
    fallback: {
      enabled: false,
      graceMs: 10_000,
      minFailures: 3,
      windowMs: 60_000,
      onAuthFailure: false,
      autoRecover: true,
      probeIntervalMs: 15_000,
      recoverStableMs: 30_000,
    },
  },
  contextManager: {
    enabled: true,
    autoStart: true,
    trace: true,
  },
}
