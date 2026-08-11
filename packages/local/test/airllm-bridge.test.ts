import { describe, expect, test } from "bun:test"
import { Effect, Layer } from "effect"
import type * as Scope from "effect/Scope"
import { FetchHttpClient } from "effect/unstable/http"
import { AppNodeBuilder } from "@autopilot-ai/core/effect/app-node-builder"
import { LayerNode } from "@autopilot-ai/core/effect/layer-node"
import { Catalog } from "@autopilot-ai/core/catalog"
import { Credential } from "@autopilot-ai/core/credential"
import { EventV2 } from "@autopilot-ai/core/event"
import { Integration } from "@autopilot-ai/core/integration"
import { Location } from "@autopilot-ai/core/location"
import { ModelV2 } from "@autopilot-ai/core/model"
import { Policy } from "@autopilot-ai/core/policy"
import { Project } from "@autopilot-ai/core/project"
import { ProviderV2 } from "@autopilot-ai/core/provider"
import { AbsolutePath } from "@autopilot-ai/core/schema"
import { AirLLMBridge } from "@autopilot-ai/local"

const qwen = { id: "Qwen3-8B", object: "model", created: 1700000000, owned_by: "qwen" }
const deepseek = { id: "deepseek-ai/DeepSeek-R1-Distill-Qwen-14B", object: "model", created: 1700000000, owned_by: "airllm" }

function fakeBridge(models: readonly unknown[] = [qwen]) {
  let current = [...models]
  const server = Bun.serve({
    port: 0,
    fetch: async (request) => {
      const url = new URL(request.url)
      if (url.pathname === "/v1/models") return Response.json({ object: "list", data: current })
      return new Response("not found", { status: 404 })
    },
  })
  return {
    endpoint: `http://127.0.0.1:${server.port}/v1`,
    setModels: (next: readonly unknown[]) => {
      current = [...next]
    },
    stop: () => server.stop(true),
  }
}

const run = <A, E, R>(effect: Effect.Effect<A, E, R | Scope.Scope>, layer: Layer.Layer<R, never>) =>
  Effect.runPromise(effect.pipe(Effect.scoped, Effect.provide(layer)))

const locationLayer = Layer.succeed(
  Location.Service,
  Location.Service.of({
    directory: AbsolutePath.make("test"),
    workspaceID: undefined,
    project: { id: Project.ID.global, directory: AbsolutePath.make("test") },
  }),
)

const catalogLayer = AppNodeBuilder.build(
  LayerNode.group([Catalog.node, EventV2.node, Credential.node, Integration.node, Policy.node]),
  [[Location.node, locationLayer]],
)

describe("AirLLMBridge", () => {
  test("reads the model list from /models", async () => {
    const fake = fakeBridge()
    try {
      const models = await run(AirLLMBridge.models(fake.endpoint), FetchHttpClient.layer)
      expect(models.map((model) => model.id)).toEqual(["Qwen3-8B"])
    } finally {
      fake.stop()
    }
  })

  test("reports healthy when the bridge is reachable", async () => {
    const fake = fakeBridge()
    try {
      expect(await run(AirLLMBridge.health(fake.endpoint), FetchHttpClient.layer)).toBe(true)
    } finally {
      fake.stop()
    }
  })

  test("reports unhealthy when the bridge endpoint is unreachable", async () => {
    const server = Bun.serve({ port: 0, fetch: () => new Response(null, { status: 503 }) })
    const endpoint = `http://127.0.0.1:${server.port}/v1`
    server.stop(true)
    expect(await run(AirLLMBridge.health(endpoint), FetchHttpClient.layer)).toBe(false)
  })

  test("reports unhealthy when the bridge returns a non-200 response", async () => {
    const server = Bun.serve({ port: 0, fetch: () => new Response("not found", { status: 404 }) })
    const endpoint = `http://127.0.0.1:${server.port}/v1`
    try {
      expect(await run(AirLLMBridge.health(endpoint), FetchHttpClient.layer)).toBe(false)
    } finally {
      server.stop(true)
    }
  })

  test("syncs bridge models into the catalog as native local models", async () => {
    const fake = fakeBridge()
    try {
      const result = await run(
        Effect.gen(function* () {
          const catalog = yield* Catalog.Service
          yield* AirLLMBridge.syncCatalog(catalog, { endpoint: fake.endpoint })
          const provider = yield* catalog.provider.get(ProviderV2.ID.make("airllm"))
          const models = yield* catalog.model.all()
          return { provider, models }
        }),
        Layer.provideMerge(catalogLayer, FetchHttpClient.layer),
      )
      expect(result.provider?.name).toBe("AirLLM")
      expect(result.provider?.api).toEqual({ type: "native", url: fake.endpoint, settings: {} })
      const qwenModel = result.models.find((model) => model.id === ModelV2.ID.make("Qwen3-8B"))
      expect(qwenModel?.api).toEqual({
        id: ModelV2.ID.make("Qwen3-8B"),
        type: "native",
        url: fake.endpoint,
        settings: {},
      })
      expect(qwenModel?.enabled).toBe(true)
      expect(qwenModel?.status).toBe("active")
      expect(qwenModel?.capabilities).toEqual({ tools: false, input: ["text"], output: ["text"] })
    } finally {
      fake.stop()
    }
  })

  test("keeps provider-slash model ids intact in the catalog", async () => {
    const fake = fakeBridge([deepseek])
    try {
      const result = await run(
        Effect.gen(function* () {
          const catalog = yield* Catalog.Service
          yield* AirLLMBridge.syncCatalog(catalog, { endpoint: fake.endpoint })
          return yield* catalog.model.all()
        }),
        Layer.provideMerge(catalogLayer, FetchHttpClient.layer),
      )
      expect(result.map((model) => model.id)).toEqual([
        ModelV2.ID.make("deepseek-ai/DeepSeek-R1-Distill-Qwen-14B"),
      ])
    } finally {
      fake.stop()
    }
  })

  test("removes models that are no longer served on re-sync", async () => {
    const fake = fakeBridge()
    try {
      const result = await run(
        Effect.gen(function* () {
          const catalog = yield* Catalog.Service
          yield* AirLLMBridge.syncCatalog(catalog, { endpoint: fake.endpoint })
          const first = (yield* catalog.model.all()).map((model) => model.id)
          fake.setModels([deepseek])
          yield* AirLLMBridge.syncCatalog(catalog, { endpoint: fake.endpoint })
          const second = (yield* catalog.model.all()).map((model) => model.id)
          return { first, second }
        }),
        Layer.provideMerge(catalogLayer, FetchHttpClient.layer),
      )
      expect(result.first).toEqual([ModelV2.ID.make("Qwen3-8B")])
      expect(result.second).toEqual([ModelV2.ID.make("deepseek-ai/DeepSeek-R1-Distill-Qwen-14B")])
    } finally {
      fake.stop()
    }
  })
})
