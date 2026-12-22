import { describe, expect, test } from "bun:test"
import { Effect, Layer } from "effect"
import type * as Scope from "effect/Scope"
import { FetchHttpClient } from "effect/unstable/http"
import { NodeServices } from "@effect/platform-node"
import { OllamaDaemon } from "@autopilot-ai/local"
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
import { AppNodeBuilder } from "@autopilot-ai/core/effect/app-node-builder"
import { LayerNode } from "@autopilot-ai/core/effect/layer-node"

const llamaTag = {
  name: "llama3.2:3b",
  model: "llama3.2:3b",
  modified_at: "2024-10-24T22:36:33.152537Z",
  size: 2019393182,
  digest: "1b6a2e73",
  details: {
    format: "gguf",
    family: "llama",
    families: ["llama"],
    parameter_size: "3.2B",
    quantization_level: "Q4_K_M",
  },
}

const qwenTag = {
  name: "qwen2.5:7b",
  model: "qwen2.5:7b",
  modified_at: "2024-11-09T10:12:00.000Z",
  size: 4687351533,
  digest: "abc123",
  details: {
    format: "gguf",
    family: "qwen2",
    families: ["qwen2"],
    parameter_size: "7.6B",
    quantization_level: "Q4_K_M",
  },
}

function fakeOllama(
  models: readonly unknown[] = [llamaTag, qwenTag],
  shows: Record<string, unknown> = {},
) {
  let current = [...models]
  const server = Bun.serve({
    port: 0,
    fetch: async (request) => {
      const url = new URL(request.url)
      if (url.pathname === "/api/version") return Response.json({ version: "0.5.13" })
      if (url.pathname === "/api/tags") return Response.json({ models: current })
      if (url.pathname === "/api/show") {
        const body = (await request.json()) as { name: string }
        const custom = shows[body.name]
        if (custom !== undefined) return Response.json(custom)
        if (body.name !== "llama3.2:3b") return Response.json({ error: "model not found" }, { status: 404 })
        return Response.json({
          model: "llama3.2:3b",
          details: { family: "llama", parameter_size: "3.2B", quantization_level: "Q4_K_M" },
          capabilities: ["completion", "tools"],
        })
      }
      return new Response("not found", { status: 404 })
    },
  })
  return {
    endpoint: `http://127.0.0.1:${server.port}`,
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

describe("OllamaDaemon", () => {
  test("reads the daemon version from /api/version", async () => {
    const fake = fakeOllama()
    try {
      const version = await run(OllamaDaemon.version(fake.endpoint), FetchHttpClient.layer)
      expect(version.version).toBe("0.5.13")
    } finally {
      fake.stop()
    }
  })

  test("reports running when the daemon is reachable", async () => {
    const fake = fakeOllama()
    try {
      expect(await run(OllamaDaemon.running(fake.endpoint), FetchHttpClient.layer)).toBe(true)
    } finally {
      fake.stop()
    }
  })

  test("reports not running when the daemon endpoint is unreachable", async () => {
    const server = Bun.serve({ port: 0, fetch: () => new Response(null, { status: 503 }) })
    const endpoint = `http://127.0.0.1:${server.port}`
    server.stop(true)
    expect(await run(OllamaDaemon.running(endpoint), FetchHttpClient.layer)).toBe(false)
  })

  test("lists installed models from /api/tags", async () => {
    const fake = fakeOllama()
    try {
      const models = await run(OllamaDaemon.models(fake.endpoint), FetchHttpClient.layer)
      expect(models.map((model) => model.name)).toEqual(["llama3.2:3b", "qwen2.5:7b"])
    } finally {
      fake.stop()
    }
  })

  test("reads model metadata from /api/show", async () => {
    const fake = fakeOllama()
    try {
      const show = await run(OllamaDaemon.show("llama3.2:3b", fake.endpoint), FetchHttpClient.layer)
      expect(show.model).toBe("llama3.2:3b")
      expect(show.details?.parameter_size).toBe("3.2B")
      expect(show.capabilities).toContain("tools")
    } finally {
      fake.stop()
    }
  })

  test("fails with not-found for an unknown model", async () => {
    const fake = fakeOllama()
    try {
      const error = await run(OllamaDaemon.show("missing:model", fake.endpoint).pipe(Effect.flip), FetchHttpClient.layer)
      expect(error.reason).toBe("not-found")
    } finally {
      fake.stop()
    }
  })

  test("syncs installed models into the catalog as native local models", async () => {
    const fake = fakeOllama()
    try {
      const result = await run(
        Effect.gen(function* () {
          const catalog = yield* Catalog.Service
          yield* OllamaDaemon.syncCatalog(catalog, { endpoint: fake.endpoint })
          const provider = yield* catalog.provider.get(ProviderV2.ID.make("ollama"))
          const models = yield* catalog.model.all()
          return { provider, models }
        }),
        Layer.provideMerge(catalogLayer, FetchHttpClient.layer),
      )
      expect(result.provider?.name).toBe("Ollama")
      expect(result.provider?.api).toEqual({ type: "native", url: `${fake.endpoint}/v1`, settings: {} })
      const llama = result.models.find((model) => model.id === ModelV2.ID.make("llama3.2:3b"))
      expect(llama?.api).toEqual({
        id: ModelV2.ID.make("llama3.2:3b"),
        type: "native",
        url: `${fake.endpoint}/v1`,
        settings: {},
      })
      expect(llama?.enabled).toBe(true)
      expect(llama?.status).toBe("active")
      expect(llama?.capabilities.tools).toBe(true)
    } finally {
      fake.stop()
    }
  })

  test("does not advertise tools for Ollama models without tool support", async () => {
    const gemmaTag = { ...llamaTag, name: "gemma3:latest", digest: "gemma123" }
    const fake = fakeOllama([gemmaTag], {
      "gemma3:latest": {
        model: "gemma3:latest",
        details: { family: "gemma3", parameter_size: "4B", quantization_level: "Q4_K_M" },
        capabilities: ["completion"],
      },
    })
    try {
      const models = await run(
        Effect.gen(function* () {
          const catalog = yield* Catalog.Service
          yield* OllamaDaemon.syncCatalog(catalog, { endpoint: fake.endpoint })
          return yield* catalog.model.all()
        }),
        Layer.provideMerge(catalogLayer, FetchHttpClient.layer),
      )
      const gemma = models.find((model) => model.id === ModelV2.ID.make("gemma3:latest"))
      expect(gemma?.capabilities.tools).toBe(false)
    } finally {
      fake.stop()
    }
  })

  test("removes models that are no longer installed on re-sync", async () => {
    const fake = fakeOllama()
    try {
      const result = await run(
        Effect.gen(function* () {
          const catalog = yield* Catalog.Service
          yield* OllamaDaemon.syncCatalog(catalog, { endpoint: fake.endpoint })
          const first = (yield* catalog.model.all()).map((model) => model.id)
          fake.setModels([llamaTag])
          yield* OllamaDaemon.syncCatalog(catalog, { endpoint: fake.endpoint })
          const second = (yield* catalog.model.all()).map((model) => model.id)
          return { first, second }
        }),
        Layer.provideMerge(catalogLayer, FetchHttpClient.layer),
      )
      expect(result.first).toHaveLength(2)
      expect(result.second).toEqual([ModelV2.ID.make("llama3.2:3b")])
    } finally {
      fake.stop()
    }
  })

  test("marks vision-capable models as image-capable in the catalog", async () => {
    const llavaTag = { ...llamaTag, name: "llava:latest", digest: "llava123" }
    const fake = fakeOllama([llamaTag, llavaTag], {
      "llava:latest": {
        model: "llava:latest",
        details: { family: "llama", parameter_size: "7.6B", quantization_level: "Q4_K_M" },
        capabilities: ["completion", "tools", "vision"],
      },
    })
    try {
      const result = await run(
        Effect.gen(function* () {
          const catalog = yield* Catalog.Service
          yield* OllamaDaemon.syncCatalog(catalog, { endpoint: fake.endpoint })
          return yield* catalog.model.all()
        }),
        Layer.provideMerge(catalogLayer, FetchHttpClient.layer),
      )
      const llama = result.find((model) => model.id === ModelV2.ID.make("llama3.2:3b"))
      const llava = result.find((model) => model.id === ModelV2.ID.make("llava:latest"))
      expect(llama?.capabilities.input).toEqual(["text"])
      expect(llava?.capabilities.input).toEqual(["text", "image"])
    } finally {
      fake.stop()
    }
  })

  test("detects vision from model_info.vision when capabilities omit it", async () => {
    const moondreamTag = { ...qwenTag, name: "moondream:latest", digest: "moon123" }
    const fake = fakeOllama([moondreamTag], {
      "moondream:latest": {
        model: "moondream:latest",
        details: { family: "moon", parameter_size: "1.9B", quantization_level: "Q4_K_M" },
        capabilities: ["completion", "tools"],
        model_info: { vision: true, "general.architecture": "moon" },
      },
    })
    try {
      const result = await run(
        Effect.gen(function* () {
          const catalog = yield* Catalog.Service
          yield* OllamaDaemon.syncCatalog(catalog, { endpoint: fake.endpoint })
          return yield* catalog.model.all()
        }),
        Layer.provideMerge(catalogLayer, FetchHttpClient.layer),
      )
      const moondream = result.find((model) => model.id === ModelV2.ID.make("moondream:latest"))
      expect(moondream?.capabilities.input).toEqual(["text", "image"])
    } finally {
      fake.stop()
    }
  })

  test("keeps models that do not report a show as text-only", async () => {
    const fake = fakeOllama([llamaTag, qwenTag])
    try {
      const result = await run(
        Effect.gen(function* () {
          const catalog = yield* Catalog.Service
          yield* OllamaDaemon.syncCatalog(catalog, { endpoint: fake.endpoint })
          return yield* catalog.model.all()
        }),
        Layer.provideMerge(catalogLayer, FetchHttpClient.layer),
      )
      const qwen = result.find((model) => model.id === ModelV2.ID.make("qwen2.5:7b"))
      expect(qwen?.capabilities.input).toEqual(["text"])
    } finally {
      fake.stop()
    }
  })

  test("re-probes model capabilities on re-sync instead of returning stale cache", async () => {
    const gemmaTag = { ...llamaTag, name: "gemma3:latest", digest: "gemma123" }
    // First sync: model reports no tool support.
    const shows: Record<string, unknown> = {
      "gemma3:latest": {
        model: "gemma3:latest",
        details: { family: "gemma3", parameter_size: "4B" },
        capabilities: ["completion"],
      },
    }
    const fake = fakeOllama([gemmaTag], shows)
    try {
      const result = await run(
        Effect.gen(function* () {
          const catalog = yield* Catalog.Service
          yield* OllamaDaemon.syncCatalog(catalog, { endpoint: fake.endpoint })
          const before = (yield* catalog.model.all()).find((m) => m.id === ModelV2.ID.make("gemma3:latest"))
          // Simulate user updating the model so it now supports tools.
          shows["gemma3:latest"] = {
            model: "gemma3:latest",
            details: { family: "gemma3", parameter_size: "4B" },
            capabilities: ["completion", "tools"],
          }
          yield* OllamaDaemon.syncCatalog(catalog, { endpoint: fake.endpoint })
          const after = (yield* catalog.model.all()).find((m) => m.id === ModelV2.ID.make("gemma3:latest"))
          return { before, after }
        }),
        Layer.provideMerge(catalogLayer, FetchHttpClient.layer),
      )
      expect(result.before?.capabilities.tools).toBe(false)
      expect(result.after?.capabilities.tools).toBe(true)
    } finally {
      fake.stop()
    }
  })

  test("reports installed when the ollama binary is available", async () => {
    if (!Bun.which("ollama")) {
      console.warn("ollama binary not found; skipping installed() check")
      return
    }
    expect(await run(OllamaDaemon.installed(), NodeServices.layer)).toBe(true)
  })

  test("reports not installed for a missing binary", async () => {
    expect(await run(OllamaDaemon.installed("ollama-definitely-missing-binary"), NodeServices.layer)).toBe(false)
  })
})
