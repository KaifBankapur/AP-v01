import { afterEach, expect } from "bun:test"
import { createServer, type Server } from "node:http"
import { LayerNode } from "@autopilot-ai/core/effect/layer-node"
import { CrossSpawnSpawner } from "@autopilot-ai/core/cross-spawn-spawner"
import { Effect } from "effect"
import { ProviderV2 } from "@autopilot-ai/core/provider"
import { ModelV2 } from "@autopilot-ai/core/model"
import { disposeAllInstances, provideTmpdirInstance } from "../fixture/fixture"
import { testEffect } from "../lib/effect"
import { Env } from "@/env"
import { Plugin } from "@/plugin"
import { Provider } from "@/provider/provider"

afterEach(async () => {
  await disposeAllInstances()
})

const it = testEffect(
  LayerNode.compile(LayerNode.group([Provider.node, Env.node, Plugin.node, CrossSpawnSpawner.node])),
)

it.live("ollama provider surfaces installed daemon models through Provider.Service", () =>
  Effect.gen(function* () {
    const server = yield* Effect.acquireRelease(
      Effect.promise(() =>
        ollamaServer([
          { name: "llama3.2:3b", size: 2019393189, capabilities: ["completion", "tools"] },
          { name: "qwen2.5-coder:7b", size: 4680331041, capabilities: ["completion", "tools"] },
        ]),
      ),
      (server) => Effect.sync(() => server.server.close()),
    )

    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const provider = yield* Provider.Service
          const providers = yield* provider.list()

          const ollama = providers[ProviderV2.ID.make("ollama")]
          expect(ollama).toBeDefined()
          expect(ollama.name).toBe("Ollama")

          const llama = ollama.models[ModelV2.ID.make("llama3.2:3b")]
          expect(llama).toBeDefined()
          expect(llama.api).toEqual({
            id: "llama3.2:3b",
            url: `${server.url}/v1`,
            npm: "@ai-sdk/openai-compatible",
          })
          expect(llama.capabilities.toolcall).toBe(true)

          const language = yield* provider.getLanguage(llama)
          expect(language).toBeDefined()
        }),
      { config: { local: { ollama: { endpoint: server.url } } } },
    )
  }),
)

it.live("ollama provider disables tools when the model does not support them", () =>
  Effect.gen(function* () {
    const server = yield* Effect.acquireRelease(
      Effect.promise(() =>
        ollamaServer([{ name: "gemma3:latest", size: 3338801804, capabilities: ["completion"] }]),
      ),
      (server) => Effect.sync(() => server.server.close()),
    )

    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const provider = yield* Provider.Service
          const providers = yield* provider.list()
          const gemma = providers[ProviderV2.ID.make("ollama")].models[ModelV2.ID.make("gemma3:latest")]

          expect(gemma.capabilities.toolcall).toBe(false)
        }),
      { config: { local: { ollama: { endpoint: server.url } } } },
    )
  }),
)

it.live("ollama provider is omitted when the daemon is unreachable", () =>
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
          expect(providers[ProviderV2.ID.make("ollama")]).toBeUndefined()
        }),
      { config: { local: { ollama: { endpoint: url } } } },
    )
  }),
)

async function ollamaServer(
  models: Array<{ name: string; size: number; capabilities: string[] }>,
): Promise<{ server: Server; url: string }> {
  const server = createServer((req, res) => {
    if (req.url === "/api/tags") {
      res.writeHead(200, { "content-type": "application/json" })
      res.end(JSON.stringify({ models: models.map(({ capabilities: _, ...model }) => model) }))
      return
    }
    if (req.url === "/api/show") {
      const chunks: Buffer[] = []
      req.on("data", (chunk) => chunks.push(chunk))
      req.on("end", () => {
        const body = JSON.parse(Buffer.concat(chunks).toString()) as { name: string }
        const model = models.find((item) => item.name === body.name)
        res.writeHead(model ? 200 : 404, { "content-type": "application/json" })
        res.end(JSON.stringify(model ? { model: model.name, capabilities: model.capabilities } : { error: "not found" }))
      })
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
