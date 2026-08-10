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
import { Permission } from "../../src/permission"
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

// Write the real source-material agent files byte-identical into the instance,
// plus the real global tools scoping from .autopilot/autopilot.jsonc.
const writeSourceMaterial = (directory: string) =>
  Effect.gen(function* () {
    yield* Effect.promise(() =>
      Bun.write(
        path.join(directory, ".autopilot", "autopilot.jsonc"),
        `{
  "tools": {
    "github-triage": false,
    "github-pr-search": false
  }
}
`,
      ),
    )
    for (const name of ["triage", "duplicate-pr"]) {
      const source = path.join(repoRoot, ".autopilot", "agent", `${name}.md`)
      yield* Effect.promise(async () => {
        const content = await Bun.file(source).text()
        await Bun.write(path.join(directory, ".autopilot", "agent", `${name}.md`), content)
      })
    }
  })

function evalPerm(agent: Agent.Info | undefined, action: string) {
  if (!agent) return undefined
  return Permission.evaluate(action, "*", agent.permission).action
}

function load<A>(fn: (svc: Agent.Interface) => Effect.Effect<A>) {
  return Agent.Service.use(fn)
}

afterEach(async () => {
  await disposeAllInstances()
})

it.instance("loads the real triage agent from .autopilot/agent/triage.md", () =>
  Effect.gen(function* () {
    const triage = yield* load((svc) => svc.get("triage"))
    expect(triage).toBeDefined()
    expect(triage?.mode).toBe("primary")
    expect(triage?.hidden).toBe(true)
    expect(triage?.native).toBe(false)
    expect(String(triage?.model?.providerID)).toBe("autopilot")
    expect(String(triage?.model?.modelID)).toBe("gpt-5.4-mini")
    expect(triage?.prompt).toContain("You are a triage agent")
    expect(evalPerm(triage, "github-triage")).toBe("allow")
    expect(evalPerm(triage, "github-pr-search")).toBe("deny")
    expect(evalPerm(triage, "read")).toBe("deny")
    expect(evalPerm(triage, "edit")).toBe("deny")
    expect(evalPerm(triage, "bash")).toBe("deny")
  }),
  {
    git: true,
    init: (directory) => writeSourceMaterial(directory),
  },
  30_000,
)

it.instance("loads the real duplicate-pr agent from .autopilot/agent/duplicate-pr.md", () =>
  Effect.gen(function* () {
    const duplicatePr = yield* load((svc) => svc.get("duplicate-pr"))
    expect(duplicatePr).toBeDefined()
    expect(duplicatePr?.mode).toBe("primary")
    expect(duplicatePr?.hidden).toBe(true)
    expect(duplicatePr?.native).toBe(false)
    expect(String(duplicatePr?.model?.providerID)).toBe("autopilot")
    expect(String(duplicatePr?.model?.modelID)).toBe("claude-haiku-4-5")
    expect(duplicatePr?.prompt).toContain("You are a duplicate PR detection agent")
    expect(evalPerm(duplicatePr, "github-pr-search")).toBe("allow")
    expect(evalPerm(duplicatePr, "github-triage")).toBe("deny")
    expect(evalPerm(duplicatePr, "read")).toBe("deny")
    expect(evalPerm(duplicatePr, "edit")).toBe("deny")
    expect(evalPerm(duplicatePr, "bash")).toBe("deny")
  }),
  {
    git: true,
    init: (directory) => writeSourceMaterial(directory),
  },
  30_000,
)

it.instance("hidden autopilot agents never become the default agent", () =>
  Effect.gen(function* () {
    const agent = yield* load((svc) => svc.defaultInfo())
    expect(agent.name).toBe("build")
    expect(agent.name).not.toBe("triage")
    expect(agent.name).not.toBe("duplicate-pr")
  }),
  {
    git: true,
    init: (directory) => writeSourceMaterial(directory),
  },
  30_000,
)

it.instance("autopilot agents are absent without source material", () =>
  Effect.gen(function* () {
    const triage = yield* load((svc) => svc.get("triage"))
    const duplicatePr = yield* load((svc) => svc.get("duplicate-pr"))
    expect(triage).toBeUndefined()
    expect(duplicatePr).toBeUndefined()
  }),
  { git: true },
  30_000,
)
