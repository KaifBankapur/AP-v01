import { Effect, Schema } from "effect"
import { RequestExecutor } from "../route"
import { ProviderShared } from "./shared"

export const DEFAULT_BASE_URL = "http://127.0.0.1:11434"

export const EmbedRequest = Schema.Struct({
  model: Schema.String,
  input: Schema.Array(Schema.String),
  keep_alive: Schema.optional(Schema.String),
})
export type EmbedRequest = Schema.Schema.Type<typeof EmbedRequest>

export const EmbedResponse = Schema.Struct({
  model: Schema.String,
  embeddings: Schema.Array(Schema.Array(Schema.Number)),
  prompt_eval_count: Schema.optional(Schema.Number),
  total_duration: Schema.optional(Schema.Number),
})
export type EmbedResponse = Schema.Schema.Type<typeof EmbedResponse>

export interface EmbedInput {
  readonly model: string
  readonly input: ReadonlyArray<string>
  readonly keepAlive?: string
  readonly baseURL?: string
  readonly apiKey?: string
}

/**
 * Produce embeddings for a batch of strings via Ollama's `/api/embed`
 * endpoint. Unlike chat, Ollama embeddings are a single unary HTTP call with
 * no streaming, so this is a thin `RequestExecutor` client (inheriting the
 * package's retry and typed `LLMError` mapping) rather than a streamed route.
 */
export const embed = Effect.fn("OllamaEmbed.embed")(function* (input: EmbedInput) {
  const executor = yield* RequestExecutor.Service
  const body = Schema.encodeSync(EmbedRequest)({
    model: input.model,
    input: [...input.input],
    keep_alive: input.keepAlive,
  })
  const response = yield* executor.execute(
    ProviderShared.jsonPost({
      url: `${ProviderShared.trimBaseUrl(input.baseURL ?? DEFAULT_BASE_URL)}/api/embed`,
      body: ProviderShared.encodeJson(body),
      headers: input.apiKey === undefined ? undefined : { authorization: `Bearer ${input.apiKey}` },
    }),
  )
  const text = yield* response.text.pipe(
    Effect.mapError((error) =>
      ProviderShared.eventError("ollama-embed", "Failed to read Ollama embed response", error.message),
    ),
  )
  return yield* Schema.decodeUnknownEffect(Schema.fromJsonString(EmbedResponse))(text).pipe(
    Effect.mapError((error) =>
      ProviderShared.eventError("ollama-embed", "Invalid Ollama embed response", error.message),
    ),
  )
})

export * as OllamaEmbed from "./ollama-embed"
