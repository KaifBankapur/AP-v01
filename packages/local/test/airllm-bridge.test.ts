import { describe, expect, test } from "bun:test"
import { Effect, Layer } from "effect"
import type * as Scope from "effect/Scope"
import { FetchHttpClient } from "effect/unstable/http"
import { AirLLMBridge } from "@autopilot-ai/local"

const qwen = { id: "Qwen3-8B", object: "model", created: 1700000000, owned_by: "qwen" }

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
})
