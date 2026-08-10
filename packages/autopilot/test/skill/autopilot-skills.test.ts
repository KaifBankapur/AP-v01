import { afterEach, expect } from "bun:test"
import { LayerNode } from "@autopilot-ai/core/effect/layer-node"
import { Effect, Layer } from "effect"
import path from "path"
import { disposeAllInstances } from "../fixture/fixture"
import { testEffect } from "../lib/effect"
import { Agent } from "../../src/agent/agent"
import { Auth } from "../../src/auth"
import { Config } from "../../src/config/config"
import { RuntimeFlags } from "../../src/effect/runtime-flags"
import { Plugin } from "../../src/plugin"
import { Provider } from "../../src/provider/provider"
import { Skill } from "../../src/skill"

const agentLayer = (flags: Partial<RuntimeFlags.Info> = {}) =>
  LayerNode.compile(
    LayerNode.group([Agent.node, Plugin.node, Provider.node, Auth.node, Config.node, Skill.node, RuntimeFlags.node]),
    [[RuntimeFlags.node, RuntimeFlags.layer(flags)]],
  )

const it = testEffect(agentLayer())

const repoRoot = path.resolve(import.meta.dir, "..", "..", "..", "..")

// Write the real source-material skill file byte-identical into the instance.
const writeSourceMaterial = (directory: string) =>
  Effect.gen(function* () {
    const source = path.join(repoRoot, ".autopilot", "skills", "effect", "SKILL.md")
    yield* Effect.promise(async () => {
      const content = await Bun.file(source).text()
      await Bun.write(path.join(directory, ".autopilot", "skills", "effect", "SKILL.md"), content)
    })
  })

function load<A>(fn: (svc: Skill.Interface) => Effect.Effect<A>) {
  return Skill.Service.use(fn)
}

afterEach(async () => {
  await disposeAllInstances()
})

it.instance("loads the real effect skill from .autopilot/skills/effect/SKILL.md", () =>
  Effect.gen(function* () {
    const effect = yield* load((svc) => svc.get("effect"))
    expect(effect).toBeDefined()
    expect(effect?.name).toBe("effect")
    expect(effect?.description).toBe("Work with Effect v4 / effect-smol TypeScript code in this repo")
    expect(effect?.location.endsWith(path.join(".autopilot", "skills", "effect", "SKILL.md"))).toBe(true)
    expect(effect?.content).toContain("# Effect")
    expect(effect?.content).toContain("Use the current Effect v4 / effect-smol source, not memory")
    expect(effect?.content).not.toContain("---")
  }),
  {
    git: true,
    init: (directory) => writeSourceMaterial(directory),
  },
  30_000,
)

it.instance("the real effect skill is included in the available skill list", () =>
  Effect.gen(function* () {
    const list = yield* load((svc) => svc.available())
    const names = list.map((skill) => skill.name)
    expect(names).toContain("effect")
    const effect = list.find((skill) => skill.name === "effect")
    expect(effect?.description).toBe("Work with Effect v4 / effect-smol TypeScript code in this repo")
  }),
  {
    git: true,
    init: (directory) => writeSourceMaterial(directory),
  },
  30_000,
)

it.instance("the built-in customize-autopilot skill is present alongside disk skills", () =>
  Effect.gen(function* () {
    const customize = yield* load((svc) => svc.get("customize-autopilot"))
    expect(customize).toBeDefined()
    expect(customize?.location).toBe("<built-in>")
    const list = yield* load((svc) => svc.available())
    const names = list.map((skill) => skill.name)
    expect(names).toContain("customize-autopilot")
    expect(names).toContain("effect")
  }),
  {
    git: true,
    init: (directory) => writeSourceMaterial(directory),
  },
  30_000,
)

it.instance("autopilot disk skills are absent without source material", () =>
  Effect.gen(function* () {
    const effect = yield* load((svc) => svc.get("effect"))
    expect(effect).toBeUndefined()
    const list = yield* load((svc) => svc.available())
    expect(list.map((skill) => skill.name)).toEqual(["customize-autopilot"])
  }),
  { git: true },
  30_000,
)

it.instance("customize-autopilot remains available even when no disk skills exist", () =>
  Effect.gen(function* () {
    const list = yield* load((svc) => svc.available())
    expect(list.map((skill) => skill.name)).toEqual(["customize-autopilot"])
  }),
  { git: true },
  30_000,
)
