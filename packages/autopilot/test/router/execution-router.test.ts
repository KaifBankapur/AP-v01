import { afterEach, expect } from "bun:test"
import { createServer, type Server } from "node:http"
import { LayerNode } from "@autopilot-ai/core/effect/layer-node"
import { CrossSpawnSpawner } from "@autopilot-ai/core/cross-spawn-spawner"
import { Effect, Option } from "effect"
import { disposeAllInstances, provideTmpdirInstance } from "../fixture/fixture"
import { testEffect } from "../lib/effect"
import { Env } from "@/env"
import { Plugin } from "@/plugin"
import { ExecutionRouter } from "@/router/router"

afterEach(async () => {
  await disposeAllInstances()
})

const it = testEffect(
  LayerNode.compile(LayerNode.group([ExecutionRouter.node, Env.node, Plugin.node, CrossSpawnSpawner.node])),
)

it.live("candidates() flattens registered providers and flags local engines", () =>
  Effect.gen(function* () {
    const server = yield* Effect.acquireRelease(
      Effect.promise(() =>
        ollamaServer([
          { name: "llama3.2:3b", size: 2019393189 },
          { name: "qwen2.5-coder:7b", size: 4680331041 },
        ]),
      ),
      (server) => Effect.sync(() => server.server.close()),
    )

    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const router = yield* ExecutionRouter.Service
          const candidates = yield* router.candidates()
          const ollama = candidates.find((c) => c.providerID === "ollama")
          expect(ollama).toBeDefined()
          expect(ollama?.local).toBe(true)
          expect(ollama?.available).toBe(true)
          expect(candidates.filter((c) => c.providerID === "ollama")).toHaveLength(2)
          expect(candidates.every((c) => c.available)).toBe(true)
        }),
      { config: { local: { ollama: { endpoint: server.url } } } },
    )
  }),
)

it.live("candidates() includes a reachable airllm bridge as a local provider", () =>
  Effect.gen(function* () {
    const server = yield* Effect.acquireRelease(
      Effect.promise(() => airllmServer([{ id: "Qwen3-8B", object: "model", created: 1700000000, owned_by: "qwen" }])),
      (server) => Effect.sync(() => server.server.close()),
    )

    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const router = yield* ExecutionRouter.Service
          const candidates = yield* router.candidates()
          const airllm = candidates.filter((c) => c.providerID === "airllm")
          expect(airllm).toHaveLength(1)
          expect(airllm[0]?.local).toBe(true)
          expect(airllm[0]?.available).toBe(true)
          expect(airllm[0]?.modelID).toBe("Qwen3-8B")
        }),
      { config: { local: { airllm: { endpoint: server.url } } } },
    )
  }),
)

it.live("candidates() reports airllm as unavailable when the bridge is unreachable", () =>
  provideTmpdirInstance(
    () =>
      Effect.gen(function* () {
        const router = yield* ExecutionRouter.Service
        const candidates = yield* router.candidates()
        const airllm = candidates.filter((c) => c.providerID === "airllm")
        expect(airllm).toHaveLength(0)
      }),
    { config: { local: { airllm: { endpoint: "http://127.0.0.1:1" } } } },
  ),
)

it.live("roleModel planner prefers airllm and errors honestly when unavailable", () =>
  Effect.gen(function* () {
    const server = yield* Effect.acquireRelease(
      Effect.promise(() => ollamaServer([{ name: "qwen2.5-coder:7b", size: 4680331041 }])),
      (server) => Effect.sync(() => server.server.close()),
    )

    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const router = yield* ExecutionRouter.Service
          const planner = yield* router.roleModel("planner")
          expect(planner.tag).toBe("unavailable")
          if (planner.tag === "unavailable") expect(planner.reason).toContain("AirLLM unavailable")
        }),
      { config: { local: { mode: "local", enabled: true, ollama: { endpoint: server.url } } } },
    )
  }),
)

it.live("roleModel planner uses a configured fallback when airllm is unavailable", () =>
  Effect.gen(function* () {
    const server = yield* Effect.acquireRelease(
      Effect.promise(() => ollamaServer([{ name: "qwen2.5-coder:7b", size: 4680331041 }])),
      (server) => Effect.sync(() => server.server.close()),
    )

    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const router = yield* ExecutionRouter.Service
          const planner = yield* router.roleModel("planner")
          expect(planner.tag).toBe("selected")
          if (planner.tag === "selected") {
            expect(planner.providerID).toBe("ollama")
            expect(planner.modelID).toBe("qwen2.5-coder:7b")
            expect(planner.reason).toContain("preferred")
          }
        }),
      {
        config: {
          local: {
            mode: "local",
            enabled: true,
            execution: { planner: { preferred: ["ollama/qwen2.5-coder:7b"] } },
            ollama: { endpoint: server.url },
          },
        },
      },
    )
  }),
)

it.live("roleModel coder with no preference picks the local-mode default", () =>
  Effect.gen(function* () {
    const server = yield* Effect.acquireRelease(
      Effect.promise(() => ollamaServer([{ name: "qwen2.5-coder:7b", size: 4680331041 }])),
      (server) => Effect.sync(() => server.server.close()),
    )

    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const router = yield* ExecutionRouter.Service
          const coder = yield* router.roleModel("coder")
          expect(coder.tag).toBe("selected")
          if (coder.tag === "selected") expect(coder.reason).toContain("local-mode default")
        }),
      { config: { local: { mode: "local", enabled: true, ollama: { endpoint: server.url } } } },
    )
  }),
)

it.live("roleModel cloud mode passes through the configured default model", () =>
  Effect.gen(function* () {
    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const router = yield* ExecutionRouter.Service
          const coder = yield* router.roleModel("coder")
          expect(coder.tag).toBe("selected")
          if (coder.tag === "selected") {
            expect(coder.providerID).toBe("anthropic")
            expect(coder.modelID).toBe("claude-sonnet-4")
            expect(coder.reason).toContain("unchanged")
          }
        }),
      { config: { model: "anthropic/claude-sonnet-4" } },
    )
  }),
)

it.live("roleModel hybrid honors an explicit execution preference", () =>
  Effect.gen(function* () {
    const server = yield* Effect.acquireRelease(
      Effect.promise(() => ollamaServer([{ name: "qwen2.5-coder:7b", size: 4680331041 }])),
      (server) => Effect.sync(() => server.server.close()),
    )

    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const router = yield* ExecutionRouter.Service
          const coder = yield* router.roleModel("coder")
          expect(coder.tag).toBe("selected")
          if (coder.tag === "selected") {
            expect(coder.providerID).toBe("ollama")
            expect(coder.reason).toContain("preferred")
          }
        }),
      {
        config: {
          local: {
            mode: "hybrid",
            enabled: true,
            execution: { coder: { preferred: ["ollama/qwen2.5-coder:7b"] } },
            ollama: { endpoint: server.url },
          },
        },
      },
    )
  }),
)

it.live("enforceLocal allows a local model in local mode and rejects a cloud model", () =>
  Effect.gen(function* () {
    const server = yield* Effect.acquireRelease(
      Effect.promise(() => ollamaServer([{ name: "qwen2.5-coder:7b", size: 4680331041 }])),
      (server) => Effect.sync(() => server.server.close()),
    )

    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const router = yield* ExecutionRouter.Service
          const local = yield* router.enforceLocal("ollama", "qwen2.5-coder:7b")
          expect(Option.isNone(local)).toBe(true)

          const cloud = yield* router.enforceLocal("anthropic", "claude-sonnet-4")
          expect(Option.isSome(cloud)).toBe(true)
          if (Option.isSome(cloud)) expect(cloud.value).toContain("not eligible in local mode")
        }),
      { config: { local: { mode: "local", enabled: true, ollama: { endpoint: server.url } } } },
    )
  }),
)

it.live("enforceLocal is a no-op in cloud and hybrid modes", () =>
  Effect.gen(function* () {
    const server = yield* Effect.acquireRelease(
      Effect.promise(() => ollamaServer([{ name: "qwen2.5-coder:7b", size: 4680331041 }])),
      (server) => Effect.sync(() => server.server.close()),
    )

    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const router = yield* ExecutionRouter.Service
          const cloud = yield* router.enforceLocal("anthropic", "claude-sonnet-4")
          expect(Option.isNone(cloud)).toBe(true)
        }),
      { config: { local: { mode: "hybrid", enabled: true, ollama: { endpoint: server.url } } } },
    )
  }),
)

async function ollamaServer(models: Array<{ name: string; size: number }>): Promise<{ server: Server; url: string }> {
  const server = createServer((_, res) => {
    res.writeHead(200, { "content-type": "application/json" })
    res.end(JSON.stringify({ models }))
  })
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
  const address = server.address()
  if (!address || typeof address === "string") throw new Error("server did not bind to a TCP port")
  return { server, url: `http://127.0.0.1:${address.port}` }
}

async function airllmServer(
  models: Array<{ id: string; object: string; created: number; owned_by: string }>,
): Promise<{ server: Server; url: string }> {
  const server = createServer((req, res) => {
    res.writeHead(200, { "content-type": "application/json" })
    if (req.url?.includes("/models")) {
      res.end(JSON.stringify({ object: "list", data: models }))
    } else {
      res.end(JSON.stringify({}))
    }
  })
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
  const address = server.address()
  if (!address || typeof address === "string") throw new Error("server did not bind to a TCP port")
  return { server, url: `http://127.0.0.1:${address.port}/v1` }
}
