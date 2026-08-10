import { ExecutionRouter } from "@/router/router"
import { Effect, Option } from "effect"
import { HttpApiBuilder } from "effect/unstable/httpapi"
import { InstanceHttpApi } from "../api"
import { type DecidePayload } from "../groups/router"

export const routerHandlers = HttpApiBuilder.group(InstanceHttpApi, "execution", (handlers) =>
  Effect.gen(function* () {
    const router = yield* ExecutionRouter.Service

    const candidates = Effect.fn("ExecutionHttpApi.candidates")(function* () {
      const candidates = yield* router.candidates()
      return { candidates }
    })

    const role = Effect.fn("ExecutionHttpApi.role")(function* (ctx: { params: { role: string } }) {
      return yield* router.roleModel(ctx.params.role)
    })

    const decide = Effect.fn("ExecutionHttpApi.decide")(function* (ctx: { payload: DecidePayload }) {
      return yield* router.decide(ctx.payload)
    })

    const enforceLocal = Effect.fn("ExecutionHttpApi.enforceLocal")(function* (ctx: {
      payload: { providerID: string; modelID: string }
    }) {
      const gate = yield* router.enforceLocal(ctx.payload.providerID, ctx.payload.modelID)
      return Option.match(gate, {
        onNone: () => ({ allowed: true }),
        onSome: (reason) => ({ allowed: false, reason }),
      })
    })

    return handlers
      .handle("candidates", candidates)
      .handle("role", role)
      .handle("decide", decide)
      .handle("enforceLocal", enforceLocal)
  }),
)
