import { Local } from "@/local/local"
import { Provider } from "@/provider/provider"
import { ConfigLocal } from "@autopilot-ai/core/v1/config/local"
import { Effect, Option, Schema } from "effect"
import { HttpApiBuilder } from "effect/unstable/httpapi"
import { InstanceHttpApi } from "../api"
import { LocalEngineHealth, LocalStatus, LocalVersion } from "../groups/local"

/** Translate the domain status into the wire DTO shape (Options become null). */
function toStatus(status: Local.Status): Schema.Schema.Type<typeof LocalStatus> {
  return {
    mode: status.mode ?? "cloud",
    enabled: status.enabled,
    endpoint: status.endpoint,
    autoStart: status.autoStart,
    running: status.running,
    version: Option.getOrNull(status.version) as Schema.Schema.Type<typeof LocalVersion> | null,
    models: Option.getOrElse(status.models, () => []),
    airllm: toEngineHealth(status.airllm),
  }
}

function toEngineHealth(health: Local.EngineHealth): Schema.Schema.Type<typeof LocalEngineHealth> {
  return {
    engine: health.engine,
    running: health.running,
    endpoint: health.endpoint,
    version: Option.getOrNull(health.version),
    models: [...health.models],
    ...(health.reason ? { reason: health.reason } : {}),
  }
}

export const localHandlers = HttpApiBuilder.group(InstanceHttpApi, "local", (handlers) =>
  Effect.gen(function* () {
    const local = yield* Local.Service
    const provider = yield* Provider.Service

    const get = Effect.fn("LocalHttpApi.get")(function* () {
      return toStatus(yield* local.status())
    })

    const setMode = Effect.fn("LocalHttpApi.setMode")(function* (ctx: { payload: { mode: ConfigLocal.Info["mode"] } }) {
      yield* local.setMode(ctx.payload.mode)
      // Rebuild provider state so the next read re-runs live local model
      // discovery. Without this, switching to local mode after the daemon was
      // down at instance start keeps the stale (empty) provider list.
      yield* provider.invalidate()
      return toStatus(yield* local.status())
    })

    const setRoles = Effect.fn("LocalHttpApi.setRoles")(function* (ctx: { payload: ConfigLocal.Roles }) {
      yield* local.setRoles(ctx.payload)
      return toStatus(yield* local.status())
    })

    return handlers.handle("get", get).handle("setMode", setMode).handle("setRoles", setRoles)
  }),
)
