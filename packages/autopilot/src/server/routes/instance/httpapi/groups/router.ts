import { ConfigLocal } from "@autopilot-ai/core/v1/config/local"
import { Schema } from "effect"
import { HttpApi, HttpApiEndpoint, HttpApiError, HttpApiGroup, OpenApi } from "effect/unstable/httpapi"
import { Authorization } from "../middleware/authorization"
import { InstanceContextMiddleware } from "../middleware/instance-context"
import { WorkspaceRoutingMiddleware, WorkspaceRoutingQuery } from "../middleware/workspace-routing"
import { described } from "./metadata"

const root = "/execution"

export const RouterPaths = {
  candidates: `${root}/candidates`,
  role: (role: string) => `${root}/role/${role}`,
  decide: `${root}/decide`,
  enforceLocal: `${root}/enforce-local`,
}

// Response schemas are Schema.Struct (not Schema.Class) so HttpApi's
// Schema.encodeUnknownEffect accepts the plain objects handlers return.
// Schema.Class encoders require class instances and reject plain objects.
export const CandidateModel = Schema.Struct({
  providerID: Schema.String,
  modelID: Schema.String,
  available: Schema.Boolean,
  local: Schema.Boolean,
})

export const CandidatesResponse = Schema.Struct({
  candidates: Schema.Array(CandidateModel),
})

export const PlanStep = Schema.Struct({
  ref: Schema.String,
  status: Schema.Literals(["selected", "unavailable"]),
  detail: Schema.String,
})

export const SelectedDecision = Schema.Struct({
  tag: Schema.Literal("selected"),
  role: Schema.String,
  providerID: Schema.String,
  modelID: Schema.String,
  plan: Schema.Array(PlanStep),
  reason: Schema.String,
})

export const UnavailableDecision = Schema.Struct({
  tag: Schema.Literal("unavailable"),
  role: Schema.String,
  plan: Schema.Array(PlanStep),
  reason: Schema.String,
})

export const Decision = Schema.Union([SelectedDecision, UnavailableDecision])

const RequestedModel = Schema.Struct({
  providerID: Schema.String,
  modelID: Schema.String,
})

const DecidePayloadSchema = Schema.Struct({
  mode: ConfigLocal.Mode,
  role: Schema.String,
  preferred: Schema.Array(Schema.String),
  requested: RequestedModel.pipe(Schema.optional),
  legacy: Schema.String.pipe(Schema.optional),
  candidates: Schema.Array(CandidateModel),
  hybridDefault: Schema.Literals(["prefer-cloud", "prefer-local"]).pipe(Schema.optional),
  isPlanner: Schema.Boolean.pipe(Schema.optional),
})

export type DecidePayload = Schema.Schema.Type<typeof DecidePayloadSchema>

const EnforceLocalPayload = Schema.Struct({
  providerID: Schema.String,
  modelID: Schema.String,
})

const EnforceLocalResult = Schema.Struct({
  allowed: Schema.Boolean,
  reason: Schema.String.pipe(Schema.optional),
})

export const RouterApi = HttpApi.make("execution")
  .add(
    HttpApiGroup.make("execution")
      .add(
        HttpApiEndpoint.get("candidates", `${root}/candidates`, {
          query: WorkspaceRoutingQuery,
          success: described(CandidatesResponse, "List of execution candidates"),
        }).annotateMerge(
          OpenApi.annotations({
            identifier: "execution.candidates",
            summary: "List execution candidates",
            description: "Every provider/model the execution router can select from, with availability and mode eligibility.",
          }),
        ),
        HttpApiEndpoint.get("role", `${root}/role/:role`, {
          params: { role: Schema.String },
          query: WorkspaceRoutingQuery,
          success: described(Decision, "Role model decision"),
        }).annotateMerge(
          OpenApi.annotations({
            identifier: "execution.role",
            summary: "Resolve role model",
            description: "Run the execution router for a role (e.g. planner, coder) against the live candidate set.",
          }),
        ),
        HttpApiEndpoint.post("decide", `${root}/decide`, {
          query: WorkspaceRoutingQuery,
          payload: DecidePayloadSchema,
          success: described(Decision, "Router decision"),
          error: HttpApiError.BadRequest,
        }).annotateMerge(
          OpenApi.annotations({
            identifier: "execution.decide",
            summary: "Run the execution router",
            description: "Execute the pure router decision against a caller-supplied candidate set.",
          }),
        ),
        HttpApiEndpoint.post("enforceLocal", `${root}/enforce-local`, {
          query: WorkspaceRoutingQuery,
          payload: EnforceLocalPayload,
          success: described(EnforceLocalResult, "Local-mode enforcement result"),
          error: HttpApiError.BadRequest,
        }).annotateMerge(
          OpenApi.annotations({
            identifier: "execution.enforceLocal",
            summary: "Check local-mode enforcement",
            description: "Whether a provider/model is allowed in the current mode; cloud and hybrid always allow.",
          }),
        ),
      )
      .annotateMerge(
        OpenApi.annotations({
          title: "execution",
          description: "Execution routing decisions for cloud/local/hybrid modes.",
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
      description: "Effect HttpApi surface for execution routing.",
    }),
  )
