import { afterEach, expect } from "bun:test"
import { createServer, type Server } from "node:http"
import path from "node:path"
import { AppNodeBuilder } from "@autopilot-ai/core/effect/app-node-builder"
import { LayerNode } from "@autopilot-ai/core/effect/layer-node"
import { CrossSpawnSpawner } from "@autopilot-ai/core/cross-spawn-spawner"
import { LocationServiceMap, locationServiceMapLayer } from "@autopilot-ai/core/location-services"
import { Effect, Option } from "effect"
import { disposeAllInstances, provideTmpdirInstance } from "../fixture/fixture"
import { testEffect } from "../lib/effect"
import { Local } from "@/local/local"
import { GlobalBus, type GlobalEvent } from "@/bus/global"
import { FSUtil } from "@autopilot-ai/core/fs-util"

afterEach(async () => {
  await disposeAllInstances()
})

const it = testEffect(
  AppNodeBuilder.build(
    LayerNode.group([Local.node, FSUtil.node, CrossSpawnSpawner.node]),
    [[LocationServiceMap.node, locationServiceMapLayer]],
  ),
)

it.live("status reports mode, enabled, and honest airllm unavailability with no daemon", () =>
  provideTmpdirInstance(
    () =>
      Effect.gen(function* () {
        const local = yield* Local.Service
        const status = yield* local.status()
        expect(status.mode).toBe("local")
        expect(status.enabled).toBe(true)
        expect(status.running).toBe(false)
        expect(status.airllm.engine).toBe("airllm")
        expect(status.airllm.running).toBe(false)
        expect(status.airllm.reason).toContain("airllm bridge not reachable")
      }),
    { config: { local: { mode: "local", enabled: true, ollama: { endpoint: "http://127.0.0.1:1" } } } },
  ),
)

it.live("status reports a running ollama daemon with version and models", () =>
  Effect.gen(function* () {
    const server = yield* Effect.acquireRelease(
      Effect.promise(() => ollamaDaemonServer("0.3.4", [{ name: "qwen2.5-coder:7b", size: 4680331041 }])),
      (server) => Effect.sync(() => server.server.close()),
    )

    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const local = yield* Local.Service
          const status = yield* local.status()
          expect(status.running).toBe(true)
          expect(Option.isSome(status.version)).toBe(true)
          if (Option.isSome(status.version)) expect(status.version.value.version).toBe("0.3.4")
          expect(Option.isSome(status.models)).toBe(true)
          if (Option.isSome(status.models)) {
            expect(status.models.value).toHaveLength(1)
            expect(status.models.value[0]?.name).toBe("qwen2.5-coder:7b")
          }
          expect(status.airllm.running).toBe(false)
        }),
      { config: { local: { mode: "hybrid", enabled: true, ollama: { endpoint: server.url } } } },
    )
  }),
)

it.live("health reports per-engine running state and models", () =>
  Effect.gen(function* () {
    const server = yield* Effect.acquireRelease(
      Effect.promise(() => ollamaDaemonServer("0.3.4", [{ name: "llama3.2:3b", size: 2019393189 }])),
      (server) => Effect.sync(() => server.server.close()),
    )

    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const local = yield* Local.Service
          const ollama = yield* local.health("ollama")
          expect(ollama.engine).toBe("ollama")
          expect(ollama.running).toBe(true)
          expect(ollama.version).toEqual(Option.some("0.3.4"))
          expect(ollama.models).toHaveLength(1)

          const airllm = yield* local.health("airllm")
          expect(airllm.running).toBe(false)
          expect(airllm.reason).toContain("airllm bridge not reachable")
        }),
      { config: { local: { mode: "hybrid", enabled: true, ollama: { endpoint: server.url } } } },
    )
  }),
)

it.live("models lists daemon tags for ollama and an empty list for airllm", () =>
  Effect.gen(function* () {
    const server = yield* Effect.acquireRelease(
      Effect.promise(() => ollamaDaemonServer("0.3.4", [{ name: "llama3.2:3b", size: 2019393189 }])),
      (server) => Effect.sync(() => server.server.close()),
    )

    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const local = yield* Local.Service
          const ollama = yield* local.models("ollama")
          const first = ollama[0]
          expect(ollama).toHaveLength(1)
          expect(first && "name" in first ? first.name : undefined).toBe("llama3.2:3b")
          const airllm = yield* local.models("airllm")
          expect(airllm).toEqual([])
        }),
      { config: { local: { mode: "hybrid", enabled: true, ollama: { endpoint: server.url } } } },
    )
  }),
)

it.live("setMode and setRoles persist into autopilot.json", () =>
  provideTmpdirInstance(
    (directory) =>
      Effect.gen(function* () {
        const local = yield* Local.Service
        yield* local.setMode("local")
        yield* local.setRoles({ planner: "ollama/qwen2.5-coder:7b" })

        const fs = yield* FSUtil.Service
        const text = yield* fs.readFileStringSafe(path.join(directory, "autopilot.json"))
        const config = JSON.parse(text!) as { local?: { mode?: string; roles?: { planner?: string } } }
        expect(config.local?.mode).toBe("local")
        expect(config.local?.roles?.planner).toBe("ollama/qwen2.5-coder:7b")
      }),
    { config: { local: { mode: "cloud", enabled: true } } },
  ),
)

it.live("setMode emits a local.mode.updated global event", () =>
  provideTmpdirInstance(
    () =>
      Effect.gen(function* () {
        const modes: Array<{ mode: string }> = []
        const listener = (event: GlobalEvent) => {
          if (event.payload.type === Local.Event.ModeUpdated.type) modes.push(event.payload.properties)
        }
        yield* Effect.acquireRelease(
          Effect.sync(() => GlobalBus.on("event", listener)),
          () => Effect.sync(() => GlobalBus.off("event", listener)),
        )

        const local = yield* Local.Service
        yield* local.setMode("hybrid")
        expect(modes.map((properties) => properties.mode)).toEqual(["hybrid"])
      }),
    { config: { local: { mode: "cloud", enabled: true } } },
  ),
)

it.live("status reports a running airllm bridge with discovered models", () =>
  Effect.gen(function* () {
    const server = yield* Effect.acquireRelease(
      Effect.promise(() => airllmBridgeServer([{ id: "Qwen3-8B", object: "model", created: 1700000000, owned_by: "qwen" }])),
      (server) => Effect.sync(() => server.server.close()),
    )

    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const local = yield* Local.Service
          const status = yield* local.status()
          expect(status.airllm.engine).toBe("airllm")
          expect(status.airllm.running).toBe(true)
          expect(status.airllm.reason).toBeUndefined()
          expect(Option.isNone(status.airllm.version)).toBe(true)
          expect(status.airllm.models).toHaveLength(1)
          const first = status.airllm.models[0]
          expect(first && "id" in first ? first.id : undefined).toBe("Qwen3-8B")
        }),
      { config: { local: { mode: "hybrid", enabled: true, airllm: { endpoint: server.url } } } },
    )
  }),
)

it.live("health reports a running airllm bridge with models", () =>
  Effect.gen(function* () {
    const server = yield* Effect.acquireRelease(
      Effect.promise(() => airllmBridgeServer([{ id: "Qwen3-8B", object: "model", created: 1700000000, owned_by: "qwen" }])),
      (server) => Effect.sync(() => server.server.close()),
    )

    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const local = yield* Local.Service
          const airllm = yield* local.health("airllm")
          expect(airllm.running).toBe(true)
          expect(Option.isNone(airllm.version)).toBe(true)
          expect(airllm.models).toHaveLength(1)
          const first = airllm.models[0]
          expect(first && "id" in first ? first.id : undefined).toBe("Qwen3-8B")
        }),
      { config: { local: { mode: "hybrid", enabled: true, airllm: { endpoint: server.url } } } },
    )
  }),
)

it.live("models lists bridge models for a reachable airllm endpoint", () =>
  Effect.gen(function* () {
    const server = yield* Effect.acquireRelease(
      Effect.promise(() => airllmBridgeServer([{ id: "Qwen3-8B", object: "model", created: 1700000000, owned_by: "qwen" }])),
      (server) => Effect.sync(() => server.server.close()),
    )

    yield* provideTmpdirInstance(
      () =>
        Effect.gen(function* () {
          const local = yield* Local.Service
          const airllm = yield* local.models("airllm")
          expect(airllm).toHaveLength(1)
          const first = airllm[0]
          expect(first && "id" in first ? first.id : undefined).toBe("Qwen3-8B")
        }),
      { config: { local: { mode: "hybrid", enabled: true, airllm: { endpoint: server.url } } } },
    )
  }),
)

function ollamaDaemonServer(
  version: string,
  models: Array<{ name: string; size: number }>,
): Promise<{ server: Server; url: string }> {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      res.writeHead(200, { "content-type": "application/json" })
      if (req.url?.includes("/api/version")) {
        res.end(JSON.stringify({ version }))
      } else {
        res.end(JSON.stringify({ models }))
      }
    })
    server.listen(0, "127.0.0.1", () => {
      const address = server.address()
      if (!address || typeof address === "string") throw new Error("server did not bind to a TCP port")
      resolve({ server, url: `http://127.0.0.1:${address.port}` })
    })
  })
}

function airllmBridgeServer(models: Array<{ id: string; object: string; created: number; owned_by: string }>): Promise<{
  server: Server
  url: string
}> {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      res.writeHead(200, { "content-type": "application/json" })
      if (req.url?.includes("/models")) {
        res.end(JSON.stringify({ object: "list", data: models }))
      } else {
        res.end(JSON.stringify({}))
      }
    })
    server.listen(0, "127.0.0.1", () => {
      const address = server.address()
      if (!address || typeof address === "string") throw new Error("server did not bind to a TCP port")
      resolve({ server, url: `http://127.0.0.1:${address.port}/v1` })
    })
  })
}
