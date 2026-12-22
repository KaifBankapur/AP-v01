import { afterEach, expect, test } from "bun:test"
import { createServer, type Server } from "node:http"
import { LayerNode } from "@autopilot-ai/core/effect/layer-node"
import { CrossSpawnSpawner } from "@autopilot-ai/core/cross-spawn-spawner"
import { Effect } from "effect"
import { ModelV2 } from "@autopilot-ai/core/model"
import { ProviderV2 } from "@autopilot-ai/core/provider"
import { disposeAllInstances, provideTmpdirInstance } from "../fixture/fixture"
import { testEffect } from "../lib/effect"
import { Env } from "@/env"
import { Plugin } from "@/plugin"
import { FreeLLMAPI } from "@/provider/freellmapi"
import { Provider } from "@/provider/provider"

afterEach(async () => {
  await disposeAllInstances()
})

const it = testEffect(
  LayerNode.compile(LayerNode.group([Provider.node, Env.node, Plugin.node, CrossSpawnSpawner.node])),
)

test("freellmapi baseURL normalizes gateway origins", () => {
  expect(FreeLLMAPI.baseURL("http://127.0.0.1:31415")).toBe("http://127.0.0.1:31415/v1")
  expect(FreeLLMAPI.baseURL("http://127.0.0.1:31415/")).toBe("http://127.0.0.1:31415/v1")
  expect(FreeLLMAPI.baseURL("http://127.0.0.1:31415/v1/")).toBe("http://127.0.0.1:31415/v1")
  expect(FreeLLMAPI.baseURL("  ")).toBe(FreeLLMAPI.DEFAULT_BASE_URL)
})

it.live("freellmapi provider discovers gateway models through Provider.Service", () =>
  Effect.gen(function* () {
    const requests: Array<string | undefined> = []
    const server = yield* Effect.acquireRelease(
      Effect.promise(() => freellmapiServer(requests)),
      (server) => Effect.sync(() => server.server.close()),
    )

    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const provider = yield* Provider.Service
          const providers = yield* provider.list()

          const freellmapi = providers[ProviderV2.ID.make("freellmapi")]
          expect(freellmapi).toBeDefined()
          expect(freellmapi.name).toBe("FreeLLMAPI")

          const auto = freellmapi.models[ModelV2.ID.make("auto")]
          expect(auto).toBeDefined()
          expect(auto.name).toBe("Unlimited")
          expect(auto.api).toEqual({
            id: "auto",
            url: `${server.url}/v1`,
            npm: "@ai-sdk/openai-compatible",
          })
          expect(auto.capabilities).toMatchObject({
            toolcall: true,
            reasoning: true,
            attachment: true,
            temperature: true,
          })
          expect(auto.limit).toMatchObject({
            context: 262_144,
            input: 262_144,
            output: 8_192,
          })

          const plain = freellmapi.models[ModelV2.ID.make("test/model")]
          expect(plain).toBeDefined()
          expect(plain.capabilities.toolcall).toBe(false)
          expect(plain.capabilities.reasoning).toBe(false)
          expect(plain.capabilities.attachment).toBe(false)
          expect(plain.limit.input).toBe(128_000)

          expect(requests).toEqual(["Bearer test-key"])

          const language = yield* provider.getLanguage(auto)
          expect(language).toBeDefined()
        }),
      {
        config: {
          provider: {
            freellmapi: {
              options: { baseURL: `${server.url}/v1`, apiKey: "test-key" },
            },
          },
        },
      },
    )
  }),
)

it.live("freellmapi provider accepts a gateway origin in config", () =>
  Effect.gen(function* () {
    const requests: Array<string | undefined> = []
    const server = yield* Effect.acquireRelease(
      Effect.promise(() => freellmapiServer(requests)),
      (server) => Effect.sync(() => server.server.close()),
    )

    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const provider = yield* Provider.Service
          const providers = yield* provider.list()
          const auto = providers[ProviderV2.ID.make("freellmapi")]?.models[ModelV2.ID.make("auto")]

          expect(auto).toBeDefined()
          expect(auto.api.url).toBe(`${server.url}/v1`)
        }),
      {
        config: {
          provider: {
            freellmapi: {
              options: { baseURL: server.url, apiKey: "test-key" },
            },
          },
        },
      },
    )
  }),
)

it.live("freellmapi provider is omitted when the gateway is unreachable", () =>
  Effect.gen(function* () {
    const url = yield* Effect.acquireRelease(
      Effect.promise(() => deadServerURL()),
      () => Effect.void,
    )

    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const provider = yield* Provider.Service
          const providers = yield* provider.list()
          expect(providers[ProviderV2.ID.make("freellmapi")]).toBeUndefined()
        }),
      {
        config: {
          provider: {
            freellmapi: {
              options: { baseURL: `${url}/v1`, apiKey: "test-key" },
            },
          },
        },
      },
    )
  }),
)

async function freellmapiServer(requests: Array<string | undefined>): Promise<{ server: Server; url: string }> {
  const server = createServer((req, res) => {
    requests.push(req.headers.authorization)
    if (req.url === "/v1/models") {
      res.writeHead(200, { "content-type": "application/json" })
      res.end(
        JSON.stringify({
          object: "list",
          data: [
            {
              id: "auto",
              name: "Auto",
              owned_by: "freellmapi",
              context_length: 262_144,
              max_input_tokens: 262_144,
              max_output_tokens: 8_192,
              capabilities: {
                tool_calling: true,
                reasoning: true,
                thinking: true,
                temperature: true,
                vision: true,
              },
            },
            {
              id: "test/model",
              name: "Test Model",
              owned_by: "test",
              context_length: 128_000,
              max_input_tokens: 128_000,
              max_output_tokens: 4_096,
              capabilities: {
                tool_calling: false,
                reasoning: false,
                thinking: false,
                temperature: false,
                vision: false,
              },
            },
          ],
        }),
      )
      return
    }
    res.writeHead(404, { "content-type": "application/json" })
    res.end(JSON.stringify({ error: "not found" }))
  })
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
  const address = server.address()
  if (!address || typeof address === "string") throw new Error("server did not bind to a TCP port")
  return { server, url: `http://127.0.0.1:${address.port}` }
}

async function deadServerURL(): Promise<string> {
  const server = createServer()
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
  const address = server.address()
  const port = typeof address === "object" && address !== null ? address.port : 0
  await new Promise<void>((resolve) => server.close(() => resolve()))
  return `http://127.0.0.1:${port}`
}
