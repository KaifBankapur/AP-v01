export * as Local from "./local"

import { Catalog } from "@autopilot-ai/core/catalog"
import { CrossSpawnSpawner } from "@autopilot-ai/core/cross-spawn-spawner"
import { makeGlobalNode } from "@autopilot-ai/core/effect/app-node"
import { httpClient } from "@autopilot-ai/core/effect/app-node-platform"
import { FSUtil } from "@autopilot-ai/core/fs-util"
import { Location } from "@autopilot-ai/core/location"
import { LocationServiceMap } from "@autopilot-ai/core/location-services"
import { AbsolutePath } from "@autopilot-ai/core/schema"
import { ConfigLocal } from "@autopilot-ai/core/v1/config/local"
import { OllamaDaemon } from "@autopilot-ai/local"
import { AirLLMBridge } from "@autopilot-ai/local"
import { LocalEvent } from "@autopilot-ai/schema/local-event"
import { GlobalBus } from "@/bus/global"
import { Config } from "@/config/config"
import { InstanceState } from "@/effect/instance-state"
import { isRecord } from "@/util/record"
import { applyEdits, modify } from "jsonc-parser"
import path from "path"
import { Context, Effect, Layer, Option, ScopedCache, Scope } from "effect"
import { HttpClient } from "effect/unstable/http"

export const Event = LocalEvent

/** Shown when a local/hybrid mode needs the Ollama daemon but it is not running. */
export const OLLAMA_NOT_RUNNING_MESSAGE =
  "Ollama is not running in the background. Please start Ollama to use local models."

const resolveLocalConfig = (info: ConfigLocal.Info | undefined): ConfigLocal.Info => ({
  ...ConfigLocal.defaults,
  ...(info ?? {}),
})

/** Local engines the Local service can probe. */
export type Engine = "ollama" | "airllm"

/**
 * Ensure the Ollama daemon is reachable (auto-starting it when configured) and
 * mirror its installed models into the location's catalog. No-op unless local
 * mode is enabled or `mode` is `local`/`hybrid`, so the default cloud path is
 * untouched. The catalog registration lives for the enclosing Scope, so callers
 * must run inside the long-lived scope that owns the shared location map.
 */
export const sync = Effect.fn("Local.sync")(function* (ref: Location.Ref) {
  const config = yield* Config.Service
  const info = yield* config.get()
  const local = resolveLocalConfig(info.local)
  if (!local.enabled && local.mode === "cloud") return
  const ollama = { ...(ConfigLocal.defaults.ollama ?? {}), ...(local.ollama ?? {}) }
  yield* OllamaDaemon.ensure({ endpoint: ollama.endpoint, autoStart: ollama.autoStart }).pipe(Effect.ignore)
  const catalog = yield* Catalog.Service
  yield* OllamaDaemon.syncCatalog(catalog, { endpoint: ollama.endpoint }).pipe(Effect.ignore)
  const airllm = { ...(ConfigLocal.defaults.airllm ?? {}), ...(local.airllm ?? {}) }
  // The managed bridge is spawned only when the project explicitly opts in
  // (`airllm.managed: true` without an external endpoint override). External
  // endpoints and unconfigured defaults are probed but never spawned here, so
  // a background sync can never surprise the user with a Python subprocess.
  const managed = info.local?.airllm?.managed === true && !info.local?.airllm?.endpoint
  yield* AirLLMBridge.ensure({
    endpoint: airllm.endpoint,
    autoStart: managed,
    model: airllm.model,
    compression: airllm.compression,
    context: airllm.context,
    python: airllm.pythonBin,
    gpu: airllm.gpu,
    cpuThreads: airllm.cpuThreads,
  }).pipe(Effect.ignore)
  yield* AirLLMBridge.syncCatalog(catalog, { endpoint: airllm.endpoint }).pipe(Effect.ignore)
})

export interface EngineHealth {
  readonly engine: Engine
  readonly running: boolean
  readonly endpoint: string
  readonly version: Option.Option<string>
  readonly models: readonly (OllamaDaemon.Tag | AirLLMBridge.Model)[]
  /** Why the engine is unavailable, present when `running` is false. */
  readonly reason?: string
}

export interface Status {
  readonly mode: ConfigLocal.Info["mode"]
  readonly enabled: boolean
  readonly endpoint: string
  readonly autoStart: boolean
  readonly running: boolean
  readonly version: Option.Option<OllamaDaemon.Version>
  readonly models: Option.Option<readonly OllamaDaemon.Tag[]>
  readonly airllm: EngineHealth
}

/** Read local AI status. Never fails; an unreachable daemon reports `running: false`. */
export const status = Effect.fn("Local.status")(function* () {
  const config = yield* Config.Service
  const info = yield* config.get()
  const local = resolveLocalConfig(info.local)
  const ollama = { ...(ConfigLocal.defaults.ollama ?? {}), ...(local.ollama ?? {}) }
  const endpoint = ollama.endpoint ?? OllamaDaemon.DEFAULT_BASE_URL
  const [version, models, airllm] = yield* Effect.all(
    [
      OllamaDaemon.version(endpoint).pipe(Effect.option),
      OllamaDaemon.models(endpoint).pipe(Effect.option),
      airllmHealth(),
    ],
    { concurrency: "unbounded" },
  )
  return {
    mode: local.mode,
    enabled: local.enabled ?? false,
    endpoint,
    autoStart: ollama.autoStart ?? false,
    running: Option.isSome(version),
    version,
    models,
    airllm,
  }
})

/** AirLLM bridge health. Never fails; an unreachable bridge reports `running: false`. */
const airllmHealth = Effect.fn("Local.airllmHealth")(function* () {
  const config = yield* Config.Service
  const info = yield* config.get()
  const local = resolveLocalConfig(info.local)
  const airllm = { ...(ConfigLocal.defaults.airllm ?? {}), ...(local.airllm ?? {}) }
  const endpoint = airllm.endpoint ?? AirLLMBridge.DEFAULT_BASE_URL
  const bridgeModels = yield* AirLLMBridge.models(endpoint).pipe(Effect.option)
  if (Option.isSome(bridgeModels)) {
    return {
      engine: "airllm" as const,
      running: true,
      endpoint,
      version: Option.none(),
      models: bridgeModels.value,
    }
  }
  return {
    engine: "airllm" as const,
    running: false,
    endpoint,
    version: Option.none(),
    models: [],
    reason: "airllm bridge not reachable",
  }
})

const ollamaHealth = Effect.fn("Local.ollamaHealth")(function* () {
  const s = yield* status()
  return {
    engine: "ollama" as const,
    running: s.running,
    endpoint: s.endpoint,
    version: Option.map(s.version, (v) => v.version),
    models: Option.getOrElse(s.models, () => []),
    ...(s.running ? {} : { reason: "ollama daemon unreachable" }),
  }
})

/** Per-engine model list; unreachable engines report an empty list. */
export const models = Effect.fn("Local.models")(function* (engine: Engine) {
  if (engine === "airllm") {
    const health = yield* airllmHealth()
    return health.models
  }
  const config = yield* Config.Service
  const info = yield* config.get()
  const local = resolveLocalConfig(info.local)
  const ollama = { ...(ConfigLocal.defaults.ollama ?? {}), ...(local.ollama ?? {}) }
  const endpoint = ollama.endpoint ?? OllamaDaemon.DEFAULT_BASE_URL
  return yield* OllamaDaemon.models(endpoint).pipe(
    Effect.catch(() => Effect.succeed([] as readonly OllamaDaemon.Tag[])),
  )
})

/**
 * Persist a `local` patch into the project's `autopilot.json` (or
 * `autopilot.jsonc` if present) so the config loader picks it back up. Nested
 * blocks are patched at the leaf level with jsonc-parser, preserving sibling
 * settings and any comments in the file.
 */
export const write = Effect.fn("Local.write")(function* (patch: ConfigLocal.Info) {
  const fs = yield* FSUtil.Service
  const dir = yield* InstanceState.directory
  const configPath = yield* resolveConfigPath(fs, dir)
  const text = (yield* fs.readFileStringSafe(configPath).pipe(Effect.catch(() => Effect.succeed("")))) || "{}"
  yield* fs.writeFileString(configPath, patchConfig(text, ["local"], patch)).pipe(Effect.orDie)
})

function resolveConfigPath(fs: FSUtil.Interface, dir: string) {
  return Effect.gen(function* () {
    for (const file of ["autopilot.json", "autopilot.jsonc"]) {
      const candidate = path.join(dir, file)
      if (yield* fs.existsSafe(candidate)) return candidate
    }
    return path.join(dir, "autopilot.json")
  })
}

function patchConfig(text: string, path: string[], patch: object): string {
  return Object.entries(patch).reduce((result, [key, value]) => {
    if (isRecord(value)) return patchConfig(result, [...path, key], value)
    return applyEdits(
      result,
      modify(result, [...path, key], value, { formattingOptions: { tabSize: 2, insertSpaces: true } }),
    )
  }, text)
}

export interface Interface {
  /** Kick off a background sync for the location, deduplicated per ref. */
  readonly ensure: (ref: Location.Ref) => Effect.Effect<void>
  /** Read local AI status. Never fails; an unreachable daemon reports `running: false`. */
  readonly status: () => Effect.Effect<Status>
  /** Per-engine health. Never fails; an unreachable engine reports `running: false`. */
  readonly health: (engine: Engine) => Effect.Effect<EngineHealth>
  /** Per-engine model list; unreachable engines report an empty list. */
  readonly models: (engine: Engine) => Effect.Effect<readonly (OllamaDaemon.Tag | AirLLMBridge.Model)[]>
  /** Re-probe every engine and return a fresh status. */
  readonly refresh: () => Effect.Effect<Status>
  /** Persist the execution mode (`local`/`hybrid`/`cloud`). */
  readonly setMode: (mode: ConfigLocal.Info["mode"]) => Effect.Effect<void>
  /** Persist the legacy role→model mapping for local execution. */
  readonly setRoles: (roles: ConfigLocal.Roles) => Effect.Effect<void>
  /** Persist a `local` patch into the project's `autopilot.json`. */
  readonly write: (patch: ConfigLocal.Info) => Effect.Effect<void>
}

export class Service extends Context.Service<Service, Interface>()("@autopilot/Local") {}

const layer = Layer.effect(
  Service,
  Effect.gen(function* () {
    const config = yield* Config.Service
    const http = yield* HttpClient.HttpClient
    const fs = yield* FSUtil.Service
    // The layer scope lives for the process (the node is global), so the
    // request that triggers the first sync can never interrupt the in-flight
    // lookup and poison the ScopedCache entry with an interrupted exit.
    const scope = yield* Scope.Scope
    const cache = yield* ScopedCache.make({
      capacity: 128,
      // Mirror the location service map's idle TTL so the catalog registration
      // re-syncs roughly when a rebuilt location would need it again.
      timeToLive: "60 minutes",
      lookup: (ref: Location.Ref) =>
        sync(ref).pipe(
          Effect.provide(LocationServiceMap.Service.get(ref)),
          Effect.tapCause((cause) => Effect.logWarning("local AI sync failed", { cause, directory: ref.directory })),
          Effect.ignore,
        ),
    })
    return Service.of({
      ensure: (ref) => Effect.forkIn(scope)(ScopedCache.get(cache, ref)).pipe(Effect.asVoid, Effect.ignore),
      status: () =>
        status().pipe(
          Effect.provideService(Config.Service, config),
          Effect.provideService(HttpClient.HttpClient, http),
        ),
      health: (engine) => {
        if (engine === "airllm") {
          return airllmHealth().pipe(
            Effect.provideService(Config.Service, config),
            Effect.provideService(HttpClient.HttpClient, http),
          )
        }
        return ollamaHealth().pipe(
          Effect.provideService(Config.Service, config),
          Effect.provideService(HttpClient.HttpClient, http),
        )
      },
      models: (engine) =>
        models(engine).pipe(
          Effect.provideService(Config.Service, config),
          Effect.provideService(HttpClient.HttpClient, http),
        ),
      refresh: () =>
        status().pipe(
          Effect.provideService(Config.Service, config),
          Effect.provideService(HttpClient.HttpClient, http),
        ),
      setMode: (mode) =>
        Effect.gen(function* () {
          const info = yield* config.get()
          // Hybrid mode enables auto phase routing (planning → AirLLM, coding →
          // cloud) unless the user pinned `routing.auto` explicitly.
          const patch: ConfigLocal.Info =
            mode === "hybrid" && info.local?.routing?.auto === undefined
              ? { mode, routing: { auto: true } }
              : { mode }
          yield* write(patch).pipe(Effect.provideService(FSUtil.Service, fs))
          yield* config.invalidate()
          const directory = yield* InstanceState.directory
          if (mode === "local" || mode === "hybrid") {
            // Re-run the per-location sync so installed local models are usable
            // immediately. The bootstrap sync no-ops for cloud mode and is cached
            // per location, so a runtime switch needs an explicit kick: drop the
            // cached no-op entry, then fork a re-lookup (same shape as `ensure`,
            // whose lookup discharges every dependency). Forked so the mode switch
            // (and any daemon auto-start) never blocks the caller.
            const ref = Location.Ref.make({ directory: AbsolutePath.make(directory) })
            yield* ScopedCache.invalidate(cache, ref)
            yield* Effect.forkIn(scope)(ScopedCache.get(cache, ref)).pipe(Effect.asVoid, Effect.ignore)
          }
          GlobalBus.emit("event", {
            directory,
            payload: { type: Event.ModeUpdated.type, properties: { mode } },
          })
        }),
      setRoles: (roles) =>
        write({ roles }).pipe(
          Effect.provideService(FSUtil.Service, fs),
          Effect.flatMap(() => config.invalidate()),
        ),
      write: (patch) =>
        write(patch).pipe(
          Effect.provideService(FSUtil.Service, fs),
          Effect.flatMap(() => config.invalidate()),
        ),
    })
  }),
)

export const node = makeGlobalNode({
  service: Service,
  layer,
  deps: [LocationServiceMap.node, httpClient, Config.node, FSUtil.node, CrossSpawnSpawner.node],
})
