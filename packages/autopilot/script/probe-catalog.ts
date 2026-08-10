import { Effect } from "effect"
import { ModelsDev } from "@autopilot-ai/core/models-dev"
import { LayerNode } from "@autopilot-ai/core/effect/layer-node"

const main = Effect.gen(function* () {
  const svc = yield* ModelsDev.Service
  const data = yield* svc.get()
  const ids = Object.keys(data).filter((id) =>
    id.includes("autopilot") || id.includes("opencode") || id.includes("ollama") || id.includes("lmstudio"),
  )
  for (const id of ids.sort()) {
    const provider = data[id]
    const free = Object.values(provider.models).filter((m) => m.cost?.input === 0 && m.cost?.output === 0).length
    console.log(`${id} | ${provider.name} | env=${provider.env.join(",")} | free=${free}`)
  }
})

const layer = LayerNode.compile(LayerNode.group([ModelsDev.node]))
await Effect.runPromise(Effect.provide(main, layer))
