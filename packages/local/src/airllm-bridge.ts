export * as AirLLMBridge from "./airllm-bridge"

import { Data, Duration, Effect, Option, Schema } from "effect"
import { HttpClient, HttpClientRequest } from "effect/unstable/http"
import type { HttpClientResponse } from "effect/unstable/http"
import { ChildProcess, ChildProcessSpawner } from "effect/unstable/process"
import { Catalog } from "@autopilot-ai/core/catalog"
import { ModelV2 } from "@autopilot-ai/core/model"
import { ProviderV2 } from "@autopilot-ai/core/provider"
import path from "node:path"

/** Default AirLLM bridge HTTP endpoint (OpenAI-compatible `/v1` API). */
export const DEFAULT_BASE_URL = "http://127.0.0.1:8766/v1"

/** Default listen port for the managed bridge subprocess. */
export const DEFAULT_PORT = 8766

/** A single entry in the OpenAI-compatible `/models` list. */
export const Model = Schema.Struct({
  id: Schema.String,
  object: Schema.optional(Schema.String),
  created: Schema.optional(Schema.Number),
  owned_by: Schema.optional(Schema.String),
})
export type Model = Schema.Schema.Type<typeof Model>

/** `/models` response. */
export const Models = Schema.Struct({
  object: Schema.optional(Schema.String),
  data: Schema.Array(Model),
})
export type Models = Schema.Schema.Type<typeof Models>

/** `GET /health` response from the managed bridge. */
export const Health = Schema.Struct({
  status: Schema.String,
  model: Schema.optional(Schema.String),
  compression: Schema.optional(Schema.String),
  device: Schema.optional(Schema.String),
  cuda_available: Schema.optional(Schema.Boolean),
  loaded: Schema.optional(Schema.Boolean),
  version: Schema.optional(Schema.String),
  load_error: Schema.optional(Schema.String),
})
export type Health = Schema.Schema.Type<typeof Health>

export class BridgeError extends Data.TaggedError("AirLLM.Error")<{
  readonly reason: "transport" | "http" | "invalid-response" | "not-running" | "spawn" | "timeout"
  readonly message: string
}> {}

const trimBaseURL = (endpoint: string) => endpoint.replace(/\/+$/, "")

const endpointOf = (endpoint: string | undefined) => trimBaseURL(endpoint ?? DEFAULT_BASE_URL)

/** `/health` lives at the root, not under the `/v1` namespace. */
const rootOf = (endpoint: string | undefined) => endpointOf(endpoint).replace(/\/v1\/?$/, "")

const execute = (request: HttpClientRequest.HttpClientRequest) =>
  Effect.gen(function* () {
    const http = yield* HttpClient.HttpClient
    const response = yield* http.execute(request).pipe(
      Effect.mapError((error) => new BridgeError({ reason: "transport", message: error.message })),
    )
    if (response.status !== 200) {
      return yield* new BridgeError({ reason: "http", message: `AirLLM bridge returned HTTP ${response.status}` })
    }
    return response
  })

const decodeJson = <S extends Schema.Top>(schema: S) => (response: HttpClientResponse.HttpClientResponse) =>
  response.text.pipe(
    Effect.mapError((error) => new BridgeError({ reason: "transport", message: error.message })),
    Effect.flatMap((text) =>
      Schema.decodeUnknownEffect(Schema.fromJsonString(schema))(text).pipe(
        Effect.mapError((error) => new BridgeError({ reason: "invalid-response", message: error.message })),
      ),
    ),
  )

/** Read the bridge model list from `GET /models`. */
export const models = Effect.fn("AirLLM.models")(function* (endpoint?: string) {
  const response = yield* execute(HttpClientRequest.get(`${endpointOf(endpoint)}/models`))
  const data = yield* decodeJson(Models)(response)
  return data.data
})

/** Read bridge health from `GET /health`. */
export const healthInfo = Effect.fn("AirLLM.healthInfo")(function* (endpoint?: string) {
  const response = yield* execute(HttpClientRequest.get(`${rootOf(endpoint)}/health`))
  return yield* decodeJson(Health)(response)
})

/** Probe whether the bridge is reachable. Never fails; unreachable reports `false`. */
export const health = Effect.fn("AirLLM.health")(function* (endpoint?: string) {
  const result = yield* models(endpoint).pipe(Effect.option)
  return Option.isSome(result)
})

export interface StartInput {
  readonly python?: string
  readonly script?: string
  readonly host?: string
  readonly port?: number
  readonly model?: string
  readonly compression?: string
  readonly context?: number
  readonly gpu?: number
  readonly cpuThreads?: number
  readonly hfCacheDir?: string
  readonly preload?: boolean
}

/**
 * Locate the repo-owned Python bridge. An explicit `AIRLLM_SERVER` override
 * wins; otherwise resolve relative to this package (monorepo layout).
 */
const defaultScriptPath = () => {
  const fromEnv = process.env["AIRLLM_SERVER"]
  if (fromEnv) return fromEnv
  return path.join(import.meta.dir, "../../../python/airllm/airllm_server.py")
}

/**
 * Launch the Python bridge as a managed child process. The bridge binds
 * `127.0.0.1:<port>` and serves the OpenAI-compatible `/v1` API; the model is
 * loaded lazily by the bridge itself, so startup is fast.
 */
export const start = Effect.fn("AirLLM.start")(function* (input?: StartInput) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner
  const script = input?.script ?? defaultScriptPath()
  const args = [
    script,
    "--host",
    input?.host ?? "127.0.0.1",
    "--port",
    String(input?.port ?? DEFAULT_PORT),
    ...(input?.model ? ["--model", input.model] : []),
    ...(input?.compression ? ["--compression", input.compression] : []),
    ...(input?.context ? ["--context", String(input.context)] : []),
    ...(input?.gpu !== undefined ? ["--gpu", String(input.gpu)] : []),
    ...(input?.cpuThreads ? ["--cpu-threads", String(input.cpuThreads)] : []),
    ...(input?.hfCacheDir ? ["--hf-cache-dir", input.hfCacheDir] : []),
    ...(input?.preload ? ["--preload"] : []),
  ]
  const handle = yield* spawner
    .spawn(
      ChildProcess.make(input?.python ?? "python", args, {
        extendEnv: true,
        stdin: "ignore",
        stdout: "ignore",
        stderr: "ignore",
      }),
    )
    .pipe(
      Effect.mapError(
        () =>
          new BridgeError({
            reason: "spawn",
            message: `Failed to start AirLLM bridge (${input?.python ?? "python"} ${script})`,
          }),
      ),
    )
  return handle.pid
})

export interface EnsureInput extends StartInput {
  readonly endpoint?: string
  readonly autoStart?: boolean
  readonly timeout?: Duration.Duration
}

/** Ensure a reachable bridge, optionally starting it when `autoStart` is set. */
export const ensure = Effect.fn("AirLLM.ensure")(function* (input?: EnsureInput) {
  const endpoint = input?.endpoint ?? DEFAULT_BASE_URL
  if (yield* health(endpoint)) {
    return { started: false, health: yield* healthInfo(endpoint).pipe(Effect.option) }
  }
  if (!input?.autoStart) {
    return yield* new BridgeError({
      reason: "not-running",
      message: `AirLLM bridge is not running at ${endpoint}`,
    })
  }
  yield* start(input)
  const timeout = input?.timeout ?? Duration.seconds(60)
  const ready = yield* waitUntilRunning(endpoint, Date.now() + Duration.toMillis(timeout))
  if (!ready) {
    return yield* new BridgeError({
      reason: "timeout",
      message: `AirLLM bridge did not become ready at ${endpoint} within ${Duration.toMillis(timeout)}ms`,
    })
  }
  return { started: true, health: yield* healthInfo(endpoint).pipe(Effect.option) }
})

const waitUntilRunning = (endpoint: string, deadline: number) =>
  Effect.gen(function* () {
    for (;;) {
      if (yield* health(endpoint)) return true
      if (Date.now() >= deadline) return false
      yield* Effect.sleep("500 millis")
    }
  })

export interface SyncCatalogInput {
  readonly endpoint?: string
}

/**
 * Upsert the bridge's model list into the catalog as native local models
 * routed to the OpenAI-compatible `/v1` endpoint. Models that are no longer
 * served are removed. The registration lives for as long as the enclosing
 * `Scope`. AirLLM serves text-only output without tool calling, so capabilities
 * reflect that honestly.
 */
export const syncCatalog = Effect.fn("AirLLM.syncCatalog")(function* (
  catalog: Catalog.Interface,
  input?: SyncCatalogInput,
) {
  const endpoint = input?.endpoint ?? DEFAULT_BASE_URL
  const list = yield* models(endpoint)
  const url = endpointOf(endpoint)
  return yield* catalog.transform((draft) => {
    const providerID = ProviderV2.ID.make("airllm")
    draft.provider.update(providerID, (provider) => {
      provider.name = "AirLLM"
      provider.api = { type: "native", url, settings: {} }
      provider.request = { headers: {}, body: {} }
    })
    const installed = new Set(list.map((model) => model.id))
    for (const record of draft.provider.list()) {
      if (record.provider.id === providerID) {
        for (const modelID of [...record.models.keys()]) {
          if (!installed.has(modelID)) draft.model.remove(providerID, modelID)
        }
      }
    }
    for (const model of list) {
      draft.model.update(providerID, ModelV2.ID.make(model.id), (registered) => {
        registered.name = model.id
        registered.api = { id: ModelV2.ID.make(model.id), type: "native", url, settings: {} }
        registered.capabilities = { tools: false, input: ["text"], output: ["text"] }
        registered.request = { headers: {}, body: {} }
        registered.variants = []
        registered.time = { released: model.created ?? 0 }
        registered.cost = []
        registered.status = "active"
        registered.enabled = true
        registered.limit = { context: 0, output: 0 }
      })
    }
  })
})
