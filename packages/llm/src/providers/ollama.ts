import { Auth } from "../route/auth"
import type { ProviderAuthOption } from "../route/auth-options"
import type { RouteDefaultsInput } from "../route/client"
import * as OpenAICompatibleChat from "../protocols/openai-compatible-chat"
import { ProviderID, type ModelID } from "../schema"

export const id = ProviderID.make("ollama")

export const DEFAULT_BASE_URL = "http://127.0.0.1:11434/v1"

export type OllamaModelOptions = RouteDefaultsInput &
  ProviderAuthOption<"optional"> & {
    readonly baseURL?: string
  }

export const routes = [OpenAICompatibleChat.route]

/**
 * Local Ollama runs an OpenAI Chat-compatible `/v1/chat/completions` endpoint
 * and ships with no default auth. A bearer token is applied only when the
 * caller configures one (mirroring the generic family `AuthOptions.bearer`,
 * but defaulting to `Auth.none` so an unauthenticated local daemon works out
 * of the box).
 */
const auth = (input: ProviderAuthOption<"optional">) => {
  if ("auth" in input && input.auth) return input.auth
  if ("apiKey" in input && input.apiKey !== undefined) return Auth.bearer(input.apiKey)
  return Auth.none
}

export const configure = (input: OllamaModelOptions = {}) => {
  const { baseURL, apiKey: _, auth: _auth, ...rest } = input
  const route = OpenAICompatibleChat.route.with({
    ...rest,
    provider: "ollama",
    endpoint: { baseURL: baseURL ?? DEFAULT_BASE_URL },
    auth: auth(input),
  })
  return {
    id,
    model: (modelID: string | ModelID) => route.model({ id: modelID, provider: id }),
    configure,
  }
}

export const provider = configure()

export const model = provider.model
