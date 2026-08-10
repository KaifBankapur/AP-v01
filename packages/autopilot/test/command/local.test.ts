import { describe, expect } from "bun:test"
import { LayerNode } from "@autopilot-ai/core/effect/layer-node"
import { ConfigV1 } from "@autopilot-ai/core/v1/config/config"
import { Effect, Layer, Option } from "effect"
import { Command } from "@/command"
import { Local } from "@/local/local"
import { CrossSpawnSpawner } from "@autopilot-ai/core/cross-spawn-spawner"
import { FSUtil } from "@autopilot-ai/core/fs-util"
import { Env } from "@/env"
import { Config } from "@/config/config"
import { Npm } from "@autopilot-ai/core/npm"
import { Auth } from "@/auth"
import { Account } from "@/account/account"
import { AccountTest } from "../fake/account"
import { AuthTest } from "../fake/auth"
import { NpmTest } from "../fake/npm"
import { testInstanceStoreLayer } from "../fixture/fixture"
import { testEffect } from "../lib/effect"

const mockLocal = Layer.mock(Local.Service)({
  status: () =>
    Effect.succeed({
      mode: "cloud",
      enabled: true,
      endpoint: "http://127.0.0.1:11434",
      autoStart: false,
      running: false,
      version: Option.none(),
      models: Option.some([
        {
          name: "qwen2.5:7b",
          size: 4_712_000_000,
          details: { parameter_size: "7.6B", quantization_level: "Q4_K_M" },
        },
        { name: "llama3.2:3b", size: 1_988_000_000 },
      ]),
      airllm: {
        engine: "airllm",
        running: false,
        endpoint: "http://127.0.0.1:8766/v1",
        version: Option.none(),
        models: [],
        reason: "airllm bridge not reachable",
      },
    }),
})

const layer = LayerNode.compile(LayerNode.group([Command.node, FSUtil.node, Env.node, CrossSpawnSpawner.node]), [
  [Local.node, mockLocal],
  [Npm.node, NpmTest.noop],
  [Auth.node, AuthTest.empty],
  [Account.node, AccountTest.empty],
])

const it = testEffect(Layer.mergeAll(layer, testInstanceStoreLayer))

describe("built-in local command", () => {
  it.instance(
    "appears in the command list",
    () =>
      Effect.gen(function* () {
        const commands = yield* Command.Service.use((command) => command.list())
        const names = commands.map((command) => command.name)
        expect(names).toContain("local")
        const local = commands.find((command) => command.name === "local")
        expect(local?.description).toContain("local AI")
        expect(local?.source).toBe("command")
      }),
    { config: { local: { enabled: true } } },
  )

  it.instance(
    "template embeds live local status",
    () =>
      Effect.gen(function* () {
        const commands = yield* Command.Service.use((command) => command.list())
        const local = commands.find((command) => command.name === "local")
        expect(local).toBeDefined()
        const template = yield* Effect.promise(() => Promise.resolve(local!.template))
        expect(template).toContain("mode: cloud")
        expect(template).toContain("enabled: yes")
        expect(template).toContain("ollama running: no")
        expect(template).toContain("models installed: 2")
        expect(template).toContain("qwen2.5:7b (4.4 GB, 7.6B, Q4_K_M)")
        expect(template).toContain("llama3.2:3b (1.9 GB)")
      }),
    { config: { local: { enabled: true, mode: "cloud" } } },
  )
})
