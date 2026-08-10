import { afterEach, expect } from "bun:test"
import { LayerNode } from "@autopilot-ai/core/effect/layer-node"
import { Effect, Layer } from "effect"
import fs from "fs/promises"
import path from "path"
import { fileURLToPath } from "url"
import { disposeAllInstances } from "../fixture/fixture"
import { testEffect } from "../lib/effect"
import { Agent } from "../../src/agent/agent"
import { Auth } from "../../src/auth"
import { Config } from "../../src/config/config"
import { RuntimeFlags } from "../../src/effect/runtime-flags"
import { Permission } from "../../src/permission"
import { Plugin } from "../../src/plugin"
import { Provider } from "../../src/provider/provider"
import { Skill } from "../../src/skill"
import { ToolRegistry } from "../../src/tool/registry"

const root = LayerNode.group([ToolRegistry.node, Agent.node])
const it = testEffect(LayerNode.compile(root, [[RuntimeFlags.node, RuntimeFlags.layer()]]))

const repoRoot = path.resolve(import.meta.dir, "..", "..", "..", "..")

// Write the real source-material tool files byte-identical into the instance,
// plus the real autopilot.jsonc whose `tools` scoping denies them. A local
// @autopilot-ai/plugin shim (backed by the real zod) lets the tools' own
// `import { tool } from "@autopilot-ai/plugin"` resolve inside the instance.
const writeSourceMaterial = (directory: string) =>
  Effect.gen(function* () {
    const autopilot = path.join(directory, ".autopilot")
    yield* Effect.promise(() => fs.mkdir(path.join(autopilot, "tool"), { recursive: true }))
    yield* Effect.promise(async () => {
      for (const name of ["github-triage", "github-pr-search"]) {
        const source = path.join(repoRoot, ".autopilot", "tool", `${name}.ts`)
        const content = await Bun.file(source).text()
        await Bun.write(path.join(autopilot, "tool", `${name}.ts`), content)
      }
      const config = await Bun.file(path.join(repoRoot, ".autopilot", "autopilot.jsonc")).text()
      await Bun.write(path.join(autopilot, "autopilot.jsonc"), config)
      const env = await Bun.file(path.join(repoRoot, ".autopilot", "env.d.ts")).text()
      await Bun.write(path.join(autopilot, "env.d.ts"), env)
    })

    const plugin = path.join(autopilot, "node_modules", "@autopilot-ai", "plugin")
    yield* Effect.promise(() => fs.mkdir(path.join(plugin, "dist"), { recursive: true }))
    yield* Effect.promise(() =>
      fs.cp(path.dirname(fileURLToPath(import.meta.resolve("zod"))), path.join(autopilot, "node_modules", "zod"), {
        dereference: true,
        recursive: true,
      }),
    )
    yield* Effect.promise(() =>
      Bun.write(
        path.join(plugin, "package.json"),
        JSON.stringify({ name: "@autopilot-ai/plugin", type: "module", exports: { ".": "./dist/index.js" } }),
      ),
    )
    yield* Effect.promise(() =>
      Bun.write(
        path.join(plugin, "dist", "index.js"),
        ["import { z } from 'zod'", "export function tool(input) {", "  return input", "}", "tool.schema = z", ""].join(
          "\n",
        ),
      ),
    )
  })

afterEach(async () => {
  await disposeAllInstances()
})

it.instance(
  "loads the real github-triage tool from .autopilot/tool/github-triage.ts",
  () =>
    Effect.gen(function* () {
      const registry = yield* ToolRegistry.Service
      const ids = yield* registry.ids()
      expect(ids).toContain("github-triage")
      const loaded = (yield* registry.all()).find((tool) => tool.id === "github-triage")
      if (!loaded) throw new Error("github-triage tool was not loaded")
      expect(loaded.description).toContain("Use this tool to assign a GitHub issue")
      const schema = loaded.jsonSchema
      if (!schema) throw new Error("github-triage tool has no JSON schema")
      const properties = (schema.properties ?? {}) as Record<string, { type?: string; enum?: string[] }>
      expect(properties.team?.type).toBe("string")
      expect(properties.team?.enum).toContain("tui")
      expect(properties.team?.enum).toContain("core")
      expect(properties.team?.enum).toContain("windows")
      expect(schema.required).toContain("team")
    }),
  { git: true, init: (directory) => writeSourceMaterial(directory) },
  60_000,
)

it.instance(
  "loads the real github-pr-search tool from .autopilot/tool/github-pr-search.ts",
  () =>
    Effect.gen(function* () {
      const registry = yield* ToolRegistry.Service
      const ids = yield* registry.ids()
      expect(ids).toContain("github-pr-search")
      const loaded = (yield* registry.all()).find((tool) => tool.id === "github-pr-search")
      if (!loaded) throw new Error("github-pr-search tool was not loaded")
      expect(loaded.description).toContain("Use this tool to search GitHub pull requests by title and description")
      const schema = loaded.jsonSchema
      if (!schema) throw new Error("github-pr-search tool has no JSON schema")
      const properties = (schema.properties ?? {}) as Record<string, { type?: string }>
      expect(properties.query?.type).toBe("string")
      expect(properties.limit?.type).toBe("number")
      expect(properties.offset?.type).toBe("number")
    }),
  { git: true, init: (directory) => writeSourceMaterial(directory) },
  60_000,
)

it.instance(
  "the real autopilot.jsonc tools scoping denies the github tools for the default agent",
  () =>
    Effect.gen(function* () {
      const agents = yield* Agent.Service
      const build = yield* agents.defaultInfo()
      expect(build.name).toBe("build")
      expect(Permission.evaluate("github-triage", "*", build.permission).action).toBe("deny")
      expect(Permission.evaluate("github-pr-search", "*", build.permission).action).toBe("deny")
      expect(Permission.evaluate("webfetch", "*", build.permission).action).toBe("allow")
    }),
  { git: true, init: (directory) => writeSourceMaterial(directory) },
  60_000,
)

it.instance(
  "the real github tools are absent without source material",
  () =>
    Effect.gen(function* () {
      const registry = yield* ToolRegistry.Service
      const ids = yield* registry.ids()
      expect(ids).not.toContain("github-triage")
      expect(ids).not.toContain("github-pr-search")
    }),
  { git: true },
  60_000,
)
