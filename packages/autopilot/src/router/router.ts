export * as ExecutionRouter from "./router"

import { LayerNode } from "@autopilot-ai/core/effect/layer-node"
import { ConfigLocal } from "@autopilot-ai/core/v1/config/local"
import { ExecutionRouter as Router } from "@autopilot-ai/core/execution/router"
import { Config } from "@/config/config"
import { Provider } from "@/provider/provider"
import { Context, Effect, Layer, Option } from "effect"

const LOCAL_PROVIDERS = Router.LOCAL_PROVIDERS

export interface Interface {
  /** All provider/model candidates known to the current project. */
  readonly candidates: () => Effect.Effect<readonly Router.CandidateModel[]>
  /** Run the pure decision against the live candidate set. */
  readonly decide: (input: Router.RouterInput) => Effect.Effect<Router.Decision>
  /**
   * Local-mode enforcement gate. Returns None when the request is allowed in
   * the current mode, or Some(reason) when local mode forbids it. Cloud and
   * hybrid modes always allow the request, so the gate is a no-op there.
   */
  readonly enforceLocal: (providerID: string, modelID: string) => Effect.Effect<Option.Option<string>>
  /**
   * Resolve the model for an execution role from `config.local` (mode +
   * `execution[role].preferred` + legacy `roles`). Cloud mode short-circuits to
   * the existing default-model selection so the cloud path stays byte-for-byte
   * identical; local/hybrid go through the preference walk.
   */
  readonly roleModel: (role: string) => Effect.Effect<Router.Decision>
}

export class Service extends Context.Service<Service, Interface>()("@autopilot/ExecutionRouter") {}

const layer = Layer.effect(
  Service,
  Effect.gen(function* () {
    const provider = yield* Provider.Service
    const config = yield* Config.Service

    const candidates = Effect.fn("ExecutionRouter.candidates")(function* () {
      const providers = yield* provider.list()
      const out: Router.CandidateModel[] = []
      for (const p of Object.values(providers)) {
        const local = LOCAL_PROVIDERS.has(p.id)
        for (const model of Object.values(p.models)) {
          out.push({ providerID: p.id, modelID: model.id, available: true, local })
        }
      }
      return out
    })

    const decide = Effect.fn("ExecutionRouter.decide")(function* (input: Router.RouterInput) {
      return Router.decide(input)
    })

    const enforceLocal = Effect.fn("ExecutionRouter.enforceLocal")(function* (providerID: string, modelID: string) {
      const info = yield* config.get()
      const local = { ...ConfigLocal.defaults, ...(info.local ?? {}) }
      if (local.mode !== "local") return Option.none()
      const candidateSet = yield* candidates()
      const decision = Router.decide({
        mode: "local",
        role: "session",
        preferred: [],
        requested: { providerID, modelID },
        candidates: candidateSet,
      })
      return decision.tag === "selected" ? Option.none() : Option.some(decision.reason)
    })

    const roleModel = Effect.fn("ExecutionRouter.roleModel")(function* (role: string) {
      const info = yield* config.get()
      const local = { ...ConfigLocal.defaults, ...(info.local ?? {}) }
      const mode = local.mode ?? ConfigLocal.defaults.mode ?? "cloud"
      const candidateSet = yield* candidates()

      if (mode === "cloud") {
        // A user-pinned role model wins in cloud mode too; otherwise fall back
        // to the configured default model. Local engines are never eligible.
        const preferred = local.execution?.[role]?.preferred ?? []
        const legacy = legacyRoleRef(local, role)
        const ref = [...preferred, ...(legacy ? [legacy] : [])].find(Boolean)
        const cloudCandidates = candidateSet.filter((c) => c.available && !c.local)
        const pinned = ref ? Router.resolveRef(ref, cloudCandidates) : undefined
        if (ref && pinned) {
          return {
            tag: "selected" as const,
            role,
            providerID: pinned.providerID,
            modelID: pinned.modelID,
            plan: [{ ref, status: "selected" as const, detail: "user-configured role model" }],
            reason: `cloud mode: ${role} model set by user (${pinned.providerID}/${pinned.modelID})`,
          }
        }
        const cloud = yield* provider.defaultModel().pipe(Effect.option)
        if (Option.isSome(cloud)) {
          return {
            tag: "selected" as const,
            role,
            providerID: cloud.value.providerID,
            modelID: cloud.value.modelID,
            plan: [],
            reason: "cloud mode: unchanged (default model)",
          }
        }
        return { tag: "unavailable" as const, role, plan: [], reason: "cloud mode: no default model available" }
      }

      // Local mode keeps a configured planner preference (AirLLM default);
      // an unconfigured planner is unavailable, never an invented fallback.
      return Router.decide({
        mode,
        role,
        isPlanner: role === "planner",
        preferred: local.execution?.[role]?.preferred ?? [],
        legacy: legacyRoleRef(local, role),
        candidates: candidateSet,
        hybridDefault: "prefer-cloud",
      })
    })

    return Service.of({ candidates, decide, enforceLocal, roleModel })
  }),
)

export const node = LayerNode.make({
  service: Service,
  layer,
  deps: [Provider.node, Config.node],
})

/** Legacy `config.local.roles.<role>` single ref, when the role has one. */
function legacyRoleRef(local: ConfigLocal.Info, role: string): string | undefined {
  if (!local.roles) return undefined
  const ref = (local.roles as Record<string, string | undefined>)[role]
  return typeof ref === "string" && ref !== "" ? ref : undefined
}
