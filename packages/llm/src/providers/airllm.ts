import { Auth } from "../route/auth"
import type { ProviderAuthOption } from "../route/auth-options"
import type { RouteDefaultsInput } from "../route/client"
import * as OpenAICompatibleChat from "../protocols/openai-compatible-chat"
import { ProviderID, type ModelID } from "../schema"

export const id = ProviderID.make("airllm")

/**
 * Default base URL for the managed local AirLLM bridge (see
 * `python/airllm/airllm_server.py`). External AirLLM deployments can override
 * `baseURL` to point at a remote endpoint.
 */
export const DEFAULT_BASE_URL = "http://127.0.0.1:8766/v1"

export type AirLLMModelOptions = RouteDefaultsInput &
  ProviderAuthOption<"optional"> & {
    readonly baseURL?: string
  }

export const routes = [OpenAICompatibleChat.route]

/**
 * The managed AirLLM bridge exposes an OpenAI Chat-compatible endpoint and
 * requires no default auth. A bearer token is applied only when the caller
 * configures one.
 */
const auth = (input: ProviderAuthOption<"optional">) => {
  if ("auth" in input && input.auth) return input.auth
  if ("apiKey" in input && input.apiKey !== undefined) return Auth.bearer(input.apiKey)
  return Auth.none
}

export const configure = (input: AirLLMModelOptions = {}) => {
  const { baseURL, apiKey: _, auth: _auth, ...rest } = input
  const route = OpenAICompatibleChat.route.with({
    ...rest,
    provider: "airllm",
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
