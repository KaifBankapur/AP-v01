export * as OllamaDaemon from "./ollama-daemon"

import { Data, Duration, Effect, Option, Schema } from "effect"
import { HttpClient, HttpClientRequest } from "effect/unstable/http"
import type { HttpClientResponse } from "effect/unstable/http"
import { ChildProcess, ChildProcessSpawner } from "effect/unstable/process"
import { Catalog } from "@autopilot-ai/core/catalog"
import { ModelV2 } from "@autopilot-ai/core/model"
import { ProviderV2 } from "@autopilot-ai/core/provider"

/** Default Ollama daemon HTTP endpoint. */
export const DEFAULT_BASE_URL = "http://127.0.0.1:11434"

/** `/api/version` response. */
export const Version = Schema.Struct({
  version: Schema.String,
})
export type Version = Schema.Schema.Type<typeof Version>

export const ModelDetails = Schema.Struct({
  parent_model: Schema.optional(Schema.String),
  format: Schema.optional(Schema.String),
  family: Schema.optional(Schema.String),
  families: Schema.optional(Schema.Array(Schema.String)),
  parameter_size: Schema.optional(Schema.String),
  quantization_level: Schema.optional(Schema.String),
})
export type ModelDetails = Schema.Schema.Type<typeof ModelDetails>

/** A single entry in the `/api/tags` model list. */
export const Tag = Schema.Struct({
  name: Schema.String,
  model: Schema.optional(Schema.String),
  modified_at: Schema.optional(Schema.String),
  size: Schema.Number,
  digest: Schema.optional(Schema.String),
  details: Schema.optional(ModelDetails),
})
export type Tag = Schema.Schema.Type<typeof Tag>

/** `/api/tags` response. */
export const Tags = Schema.Struct({
  models: Schema.Array(Tag),
})
export type Tags = Schema.Schema.Type<typeof Tags>

export const ShowRequest = Schema.Struct({
  name: Schema.String,
})
export type ShowRequest = Schema.Schema.Type<typeof ShowRequest>

/** Focused subset of the `/api/show` response. */
export const Show = Schema.Struct({
  model: Schema.optional(Schema.String),
  modelfile: Schema.optional(Schema.String),
  parameters: Schema.optional(Schema.String),
  template: Schema.optional(Schema.String),
  details: Schema.optional(ModelDetails),
  capabilities: Schema.optional(Schema.Array(Schema.String)),
  model_info: Schema.optional(Schema.Record(Schema.String, Schema.Json)),
})
export type Show = Schema.Schema.Type<typeof Show>

export class DaemonError extends Data.TaggedError("OllamaDaemon.Error")<{
  readonly reason: "transport" | "http" | "invalid-response" | "not-running" | "not-found" | "spawn" | "timeout"
  readonly message: string
}> {}

const trimBaseURL = (endpoint: string) => endpoint.replace(/\/+$/, "")

const endpointOf = (endpoint: string | undefined) => trimBaseURL(endpoint ?? DEFAULT_BASE_URL)

const execute = (request: HttpClientRequest.HttpClientRequest) =>
  Effect.gen(function* () {
    const http = yield* HttpClient.HttpClient
    const response = yield* http.execute(request).pipe(
      Effect.mapError((error) => new DaemonError({ reason: "transport", message: error.message })),
    )
    if (response.status !== 200) {
      return yield* new DaemonError({
        reason: response.status === 404 ? "not-found" : "http",
        message: `Ollama daemon returned HTTP ${response.status}`,
      })
    }
    return response
  })

const decodeJson = <S extends Schema.Top>(schema: S) => (response: HttpClientResponse.HttpClientResponse) =>
  response.text.pipe(
    Effect.mapError((error) => new DaemonError({ reason: "transport", message: error.message })),
    Effect.flatMap((text) =>
      Schema.decodeUnknownEffect(Schema.fromJsonString(schema))(text).pipe(
        Effect.mapError((error) => new DaemonError({ reason: "invalid-response", message: error.message })),
      ),
    ),
  )

/** Read the daemon version from `GET /api/version`. */
export const version = Effect.fn("OllamaDaemon.version")(function* (endpoint?: string) {
  const response = yield* execute(HttpClientRequest.get(`${endpointOf(endpoint)}/api/version`))
  return yield* decodeJson(Version)(response)
})

/** Detect a reachable daemon. Never fails; unreachable endpoints report `false`. */
export const running = Effect.fn("OllamaDaemon.running")(function* (endpoint?: string) {
  const result = yield* version(endpoint).pipe(Effect.option)
  return Option.isSome(result)
})

/** Detect the `ollama` binary via its `--version` exit code. */
export const installed = Effect.fn("OllamaDaemon.installed")(function* (binary?: string) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner
  return yield* spawner
    .exitCode(
      ChildProcess.make(binary ?? "ollama", ["--version"], {
        extendEnv: true,
        stdin: "ignore",
        stdout: "ignore",
        stderr: "ignore",
      }),
    )
    .pipe(Effect.match({ onSuccess: (code) => code === 0, onFailure: () => false }))
})

/**
 * Launch `ollama serve` as a managed child process. The daemon lives for as
 * long as the enclosing `Scope`; closing the scope terminates it.
 */
export const start = Effect.fn("OllamaDaemon.start")(function* (binary?: string) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner
  const name = binary ?? "ollama"
  const handle = yield* spawner
    .spawn(
      ChildProcess.make(name, ["serve"], {
        extendEnv: true,
        stdin: "ignore",
        stdout: "ignore",
        stderr: "ignore",
      }),
    )
    .pipe(Effect.mapError(() => new DaemonError({ reason: "spawn", message: `Failed to start "${name} serve"` })))
  return handle.pid
})

export interface EnsureInput {
  readonly endpoint?: string
  readonly autoStart?: boolean
  readonly binary?: string
  readonly timeout?: Duration.Duration
}

/** Ensure a running daemon, optionally starting it when `autoStart` is set. */
export const ensure = Effect.fn("OllamaDaemon.ensure")(function* (input: EnsureInput) {
  const endpoint = input.endpoint ?? DEFAULT_BASE_URL
  if (yield* running(endpoint)) {
    return { started: false, version: yield* version(endpoint).pipe(Effect.option) }
  }
  if (!input.autoStart) {
    return yield* new DaemonError({
      reason: "not-running",
      message: `Ollama daemon is not running at ${endpoint}`,
    })
  }
  yield* start(input.binary)
  const timeout = input.timeout ?? Duration.seconds(30)
  const ready = yield* waitUntilRunning(endpoint, Date.now() + Duration.toMillis(timeout))
  if (!ready) {
    return yield* new DaemonError({
      reason: "timeout",
      message: `Ollama daemon did not become ready at ${endpoint} within ${Duration.toMillis(timeout)}ms`,
    })
  }
  return { started: true, version: yield* version(endpoint).pipe(Effect.option) }
})

const waitUntilRunning = (endpoint: string, deadline: number) =>
  Effect.gen(function* () {
    for (;;) {
      if (yield* running(endpoint)) return true
      if (Date.now() >= deadline) return false
      yield* Effect.sleep("500 millis")
    }
  })

/** List installed models from `GET /api/tags`. */
export const models = Effect.fn("OllamaDaemon.models")(function* (endpoint?: string) {
  const response = yield* execute(HttpClientRequest.get(`${endpointOf(endpoint)}/api/tags`))
  const tags = yield* decodeJson(Tags)(response)
  return tags.models
})

/** Read model metadata from `POST /api/show`. */
export const show = Effect.fn("OllamaDaemon.show")(function* (name: string, endpoint?: string) {
  const body = Schema.encodeSync(Schema.fromJsonString(ShowRequest))({ name })
  const response = yield* execute(
    HttpClientRequest.post(`${endpointOf(endpoint)}/api/show`).pipe(HttpClientRequest.bodyText(body, "application/json")),
  )
  return yield* decodeJson(Show)(response)
})

export interface SyncCatalogInput {
  readonly endpoint?: string
}

/**
 * Upsert the daemon's installed models into the catalog as native local
 * models routed to the OpenAI-compatible `/v1` endpoint. Models that are no
 * longer installed are removed. The registration lives for as long as the
 * enclosing `Scope`.
 */
const showCache = new Map<string, Show | null>()

const visionCacheKey = (endpoint: string, tag: Tag) => `${endpointOf(endpoint)}|${tag.name}|${tag.digest ?? ""}`

const isVisionModel = (show: Show | undefined): boolean => {
  if (!show) return false
  if (show.capabilities?.includes("vision")) return true
  return show.model_info?.["vision"] === true
}

const showMetadata = (endpoint: string, tag: Tag) =>
  Effect.sync(() => showCache.get(visionCacheKey(endpoint, tag))).pipe(
    Effect.flatMap((cached) => {
      if (cached !== undefined) return Effect.succeed(cached === null ? Option.none<Show>() : Option.some(cached))
      return show(tag.name, endpoint).pipe(
        Effect.option,
        Effect.tap((result) =>
          Effect.sync(() => showCache.set(visionCacheKey(endpoint, tag), Option.getOrUndefined(result) ?? null)),
        ),
      )
    }),
  )

/**
 * Upsert the daemon's installed models into the catalog as native local
 * models routed to the OpenAI-compatible `/v1` endpoint. Models that are no
 * longer installed are removed. The registration lives for as long as the
 * enclosing `Scope`.
 */
export const syncCatalog = Effect.fn("OllamaDaemon.syncCatalog")(function* (
  catalog: Catalog.Interface,
  input?: SyncCatalogInput,
) {
  const endpoint = input?.endpoint ?? DEFAULT_BASE_URL
  // Drop cached /api/show metadata so freshly pulled models (or models whose
  // capabilities changed) are re-probed instead of returning stale results.
  showCache.clear()
  const tags = yield* models(endpoint)
  const url = `${endpointOf(endpoint)}/v1`
  const metadata = yield* Effect.forEach(tags, (tag) => showMetadata(endpoint, tag), {
    concurrency: "unbounded",
  })
  const vision = new Set(
    tags.filter((_, index) => isVisionModel(Option.getOrUndefined(metadata[index]))).map((tag) => tag.name),
  )
  const tools = new Set(
    tags
      .filter((_, index) => Option.getOrUndefined(metadata[index])?.capabilities?.includes("tools"))
      .map((tag) => tag.name),
  )
  return yield* catalog.transform((draft) => {
    const providerID = ProviderV2.ID.make("ollama")
    draft.provider.update(providerID, (provider) => {
      provider.name = "Ollama"
      provider.api = { type: "native", url, settings: {} }
      provider.request = { headers: {}, body: {} }
    })
    const installed = new Set(tags.map((tag) => tag.name))
    for (const record of draft.provider.list()) {
      if (record.provider.id === providerID) {
        for (const modelID of [...record.models.keys()]) {
          if (!installed.has(modelID)) draft.model.remove(providerID, modelID)
        }
      }
    }
    for (const tag of tags) {
      draft.model.update(providerID, ModelV2.ID.make(tag.name), (model) => {
        const released = tag.modified_at ? Date.parse(tag.modified_at) : 0
        model.name = tag.name
        model.api = { id: ModelV2.ID.make(tag.name), type: "native", url, settings: {} }
        model.capabilities = {
          tools: tools.has(tag.name),
          input: vision.has(tag.name) ? ["text", "image"] : ["text"],
          output: ["text"],
        }
        model.request = { headers: {}, body: {} }
        model.variants = []
        model.time = { released: Number.isFinite(released) ? released : 0 }
        model.cost = []
        model.status = "active"
        model.enabled = true
        model.limit = { context: 0, output: 0 }
      })
    }
  })
})
