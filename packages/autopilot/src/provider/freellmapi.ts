import { Option, Schema } from "effect"
import { optional } from "@autopilot-ai/core/schema"

export const DEFAULT_BASE_URL = "http://127.0.0.1:31415/v1"

export const Model = Schema.Struct({
  id: Schema.String,
  name: optional(Schema.String),
  owned_by: optional(Schema.String),
  context_length: optional(Schema.Number),
  max_input_tokens: optional(Schema.Number),
  max_output_tokens: optional(Schema.Number),
  capabilities: optional(
    Schema.Struct({
      tool_calling: optional(Schema.Boolean),
      reasoning: optional(Schema.Boolean),
      thinking: optional(Schema.Boolean),
      temperature: optional(Schema.Boolean),
      vision: optional(Schema.Boolean),
    }),
  ),
})
export type Model = Schema.Schema.Type<typeof Model>

const Response = Schema.Struct({
  data: Schema.Array(Model),
})

/**
 * FreeLLMAPI exposes an OpenAI-compatible API. Users may configure it as the
 * dashboard origin (`http://127.0.0.1:31415`) instead of the inference base
 * (`http://127.0.0.1:31415/v1`), so normalize both forms to the `/v1` base.
 */
export function baseURL(value: string) {
  const trimmed = value.trim().replace(/\/+$/, "")
  if (trimmed === "") return DEFAULT_BASE_URL
  return /\/v1$/i.test(trimmed) ? trimmed : `${trimmed}/v1`
}

export function models(input: { baseURL?: string; apiKey?: string; signal?: AbortSignal } = {}) {
  return fetchModels(baseURL(input.baseURL ?? DEFAULT_BASE_URL), input.apiKey, input.signal)
}

async function fetchModels(endpoint: string, apiKey?: string, signal?: AbortSignal): Promise<readonly Model[]> {
  const res = await fetch(`${endpoint}/models`, {
    headers: apiKey ? { authorization: `Bearer ${apiKey}` } : undefined,
    signal: signal ?? AbortSignal.timeout(10_000),
  })
  if (res.status !== 200) {
    const body = await res.text().catch(() => "")
    throw new Error(`FreeLLMAPI returned ${res.status} for ${endpoint}/models${body ? `: ${body.slice(0, 200)}` : ""}`)
  }
  const data: unknown = await res.json()
  const decoded = Schema.decodeUnknownOption(Response)(data)
  if (Option.isNone(decoded)) throw new Error("FreeLLMAPI returned an unexpected /v1/models response")
  return decoded.value.data
}

export * as FreeLLMAPI from "./freellmapi"
