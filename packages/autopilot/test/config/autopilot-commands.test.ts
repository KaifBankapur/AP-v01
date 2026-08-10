import { afterEach, expect } from "bun:test"
import { LayerNode } from "@autopilot-ai/core/effect/layer-node"
import { CrossSpawnSpawner } from "@autopilot-ai/core/cross-spawn-spawner"
import { Effect } from "effect"
import fs from "fs/promises"
import path from "path"
import { Config } from "../../src/config/config"
import { Env } from "../../src/env"
import { FSUtil } from "@autopilot-ai/core/fs-util"
import { disposeAllInstances } from "../fixture/fixture"
import { testEffect } from "../lib/effect"

const it = testEffect(
  LayerNode.compile(LayerNode.group([Config.node, FSUtil.node, Env.node, CrossSpawnSpawner.node])),
)

const repoRoot = path.resolve(import.meta.dir, "..", "..", "..", "..")

// Write the real source-material command files byte-identical into the instance.
const writeSourceMaterial = (directory: string) =>
  Effect.gen(function* () {
    const source = path.join(repoRoot, ".autopilot", "command")
    const entries = yield* Effect.promise(() => fs.readdir(source))
    yield* Effect.promise(async () => {
      for (const name of entries) {
        const content = await Bun.file(path.join(source, name)).text()
        await Bun.write(path.join(directory, ".autopilot", "command", name), content)
      }
    })
  })

afterEach(async () => {
  await disposeAllInstances()
})

it.instance(
  "loads every real command from .autopilot/command",
  () =>
    Effect.gen(function* () {
      const config = yield* Config.use.get()
      const names = Object.keys(config.command ?? {}).toSorted()
      expect(names).toEqual(
        ["ai-deps", "changelog", "commit", "issues", "learn", "rmslop", "spellcheck", "translate"].toSorted(),
      )
    }),
  { git: true, init: (directory) => writeSourceMaterial(directory) },
  60_000,
)

it.instance(
  "loads the real commit command with frontmatter intact",
  () =>
    Effect.gen(function* () {
      const config = yield* Config.use.get()
      const commit = config.command?.["commit"]
      expect(commit).toBeDefined()
      expect(commit?.description).toBe("git commit and push")
      expect(commit?.model).toBe("autopilot/kimi-k2.5")
      expect(commit?.subtask).toBe(true)
      expect(commit?.template).toContain("commit and push")
      expect(commit?.template).toContain("if there are conflicts DO NOT FIX THEM")
    }),
  { git: true, init: (directory) => writeSourceMaterial(directory) },
  60_000,
)

it.instance(
  "loads the real issues command with ARGUMENTS placeholder",
  () =>
    Effect.gen(function* () {
      const config = yield* Config.use.get()
      const issues = config.command?.["issues"]
      expect(issues).toBeDefined()
      expect(issues?.description).toBe("find issue(s) on github")
      expect(issues?.model).toBe("autopilot/claude-haiku-4-5")
      expect(issues?.template).toContain("$ARGUMENTS")
      expect(issues?.subtask).toBeUndefined()
    }),
  { git: true, init: (directory) => writeSourceMaterial(directory) },
  60_000,
)

it.instance(
  "real commands are absent without source material",
  () =>
    Effect.gen(function* () {
      const config = yield* Config.use.get()
      expect(config.command?.["commit"]).toBeUndefined()
      expect(config.command?.["issues"]).toBeUndefined()
    }),
  { git: true },
  60_000,
)
