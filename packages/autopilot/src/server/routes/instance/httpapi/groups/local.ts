import { ConfigLocal } from "@autopilot-ai/core/v1/config/local"
import { Schema } from "effect"
import { HttpApi, HttpApiEndpoint, HttpApiError, HttpApiGroup, OpenApi } from "effect/unstable/httpapi"
import { Authorization } from "../middleware/authorization"
import { InstanceContextMiddleware } from "../middleware/instance-context"
import { WorkspaceRoutingMiddleware, WorkspaceRoutingQuery } from "../middleware/workspace-routing"
import { described } from "./metadata"

const root = "/local"

export const LocalPaths = {
  get: root,
  setMode: `${root}/mode`,
  setRoles: `${root}/roles`,
}

export const LocalVersion = Schema.Struct({
  version: Schema.String,
})

export const LocalEngineHealth = Schema.Struct({
  engine: Schema.Literals(["ollama", "airllm"]),
  running: Schema.Boolean,
  endpoint: Schema.String,
  version: Schema.NullOr(Schema.String),
  models: Schema.Array(Schema.Record(Schema.String, Schema.Unknown)),
  /** Present when the engine is not running. */
  reason: Schema.String.pipe(Schema.optional),
})

export const LocalStatus = Schema.Struct({
  mode: ConfigLocal.Mode,
  enabled: Schema.Boolean,
  endpoint: Schema.String,
  autoStart: Schema.Boolean,
  running: Schema.Boolean,
  version: Schema.NullOr(LocalVersion),
  models: Schema.Array(Schema.Record(Schema.String, Schema.Unknown)),
  airllm: LocalEngineHealth,
})

const SetModePayload = Schema.Struct({
  mode: ConfigLocal.Mode,
})

export const LocalApi = HttpApi.make("local")
  .add(
    HttpApiGroup.make("local")
      .add(
        HttpApiEndpoint.get("get", root, {
          query: WorkspaceRoutingQuery,
          success: described(LocalStatus, "Local AI status"),
        }).annotateMerge(
          OpenApi.annotations({
            identifier: "local.get",
            summary: "Get local AI status",
            description: "Read execution mode, enabled state, and per-engine health (Ollama + AirLLM bridge).",
          }),
        ),
        HttpApiEndpoint.post("setMode", `${root}/mode`, {
          query: WorkspaceRoutingQuery,
          payload: SetModePayload,
          success: described(LocalStatus, "Updated local AI status"),
          error: HttpApiError.BadRequest,
        }).annotateMerge(
          OpenApi.annotations({
            identifier: "local.setMode",
            summary: "Set execution mode",
            description: "Persist the execution mode (cloud, local, or hybrid) and return the updated status.",
          }),
        ),
        HttpApiEndpoint.post("setRoles", `${root}/roles`, {
          query: WorkspaceRoutingQuery,
          payload: ConfigLocal.Roles,
          success: described(LocalStatus, "Updated local AI status"),
          error: HttpApiError.BadRequest,
        }).annotateMerge(
          OpenApi.annotations({
            identifier: "local.setRoles",
            summary: "Set legacy role models",
            description: "Persist the legacy role→model mapping and return the updated status.",
          }),
        ),
      )
      .annotateMerge(
        OpenApi.annotations({
          title: "local",
          description: "Local AI execution mode and engine health routes.",
        }),
      )
      .middleware(InstanceContextMiddleware)
      .middleware(WorkspaceRoutingMiddleware)
      .middleware(Authorization),
  )
  .annotateMerge(
    OpenApi.annotations({
      title: "autopilot HttpApi",
      version: "0.0.1",
      description: "Effect HttpApi surface for local execution routes.",
    }),
  )
