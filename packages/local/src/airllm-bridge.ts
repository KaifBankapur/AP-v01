export * as AirLLMBridge from "./airllm-bridge"

import { Data, Effect, Option, Schema } from "effect"
import { HttpClient, HttpClientRequest } from "effect/unstable/http"
import type { HttpClientResponse } from "effect/unstable/http"

/** Default AirLLM bridge HTTP endpoint (OpenAI-compatible `/v1` API). */
export const DEFAULT_BASE_URL = "http://127.0.0.1:8766/v1"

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

export class BridgeError extends Data.TaggedError("AirLLM.Error")<{
  readonly reason: "transport" | "http" | "invalid-response"
  readonly message: string
}> {}

const trimBaseURL = (endpoint: string) => endpoint.replace(/\/+$/, "")

const endpointOf = (endpoint: string | undefined) => trimBaseURL(endpoint ?? DEFAULT_BASE_URL)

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

/** Probe whether the bridge is reachable. Never fails; unreachable reports `false`. */
export const health = Effect.fn("AirLLM.health")(function* (endpoint?: string) {
  const result = yield* models(endpoint).pipe(Effect.option)
  return Option.isSome(result)
})
