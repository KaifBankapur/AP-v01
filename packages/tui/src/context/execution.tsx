import { createStore } from "solid-js/store"
import { createSimpleContext } from "./helper"
import { batch, createEffect, createMemo, onCleanup } from "solid-js"
import { useSDK } from "./sdk"
import type { ExecutionRoleResponse, LocalGetResponse } from "@autopilot-ai/sdk/v2"

export type ExecutionMode = "cloud" | "local" | "hybrid"

type RoleDecision = NonNullable<ExecutionRoleResponse>
type EngineHealth = NonNullable<LocalGetResponse["airllm"]>

type Store = {
  mode?: ExecutionMode
  enabled: boolean
  running: boolean
  airllm?: EngineHealth
  roles: Partial<Record<string, RoleDecision>>
  ready: boolean
  warning?: string
}

export const MODES: readonly ExecutionMode[] = ["cloud", "local", "hybrid"]

const OLLAMA_NOT_RUNNING_MESSAGE =
  "Ollama is not running in the background. Please start Ollama to use local models."

const ROLE_ORDER: readonly string[] = ["planner", "coder"]

/** Local mode has no planner (planning needs a high-parameter model), so the role chain is just the coder. */
const rolesForMode = (mode?: ExecutionMode) => (mode === "local" ? ["coder"] : ROLE_ORDER)

export const { use: useExecution, provider: ExecutionProvider } = createSimpleContext({
  name: "Execution",
  init: () => {
    const sdk = useSDK()

    const [store, setStore] = createStore<Store>({
      enabled: false,
      running: false,
      roles: {},
      ready: false,
    })

    async function load() {
      const status = (await sdk.client.local.get().then((res) => res.data)) ?? null
      const order = rolesForMode(status?.mode)
      const roleResults = await Promise.all(
        order.map((role) => sdk.client.execution.role({ role }).then((res) => res.data)),
      )
      batch(() => {
        setStore({
          mode: status?.mode,
          enabled: status?.enabled ?? false,
          running: status?.running ?? false,
          airllm: status?.airllm,
          roles: Object.fromEntries(order.map((role, index) => [role, roleResults[index]])),
          ready: true,
          warning: status?.mode === "local" && !status?.running ? OLLAMA_NOT_RUNNING_MESSAGE : undefined,
        })
      })
      return status?.models
    }

    const refresh = () => load().catch(() => undefined)

    createEffect(() => {
      if (store.ready) return
      void load().catch(() => {})
    })

    // While local mode is active, keep probing so the UI notices:
    // 1. When Ollama starts (if it was down)
    // 2. When new models are pulled or existing models are removed
    // On each tick the Ollama tag list is compared with the previous snapshot;
    // when it changes, setMode re-syncs the catalog + provider state.
    let lastModelsDigest = ""
    createEffect(() => {
      if (store.mode !== "local") return
      const timer = setInterval(async () => {
        try {
          const models = await sdk.client.local.get().then((res) => res.data?.models)
          const digest = Array.isArray(models) ? models.map((m: any) => `${m.name}:${m.size}`).join(",") : ""
          if (digest && digest !== lastModelsDigest) {
            if (lastModelsDigest !== "") {
              // Models changed — trigger a full catalog + provider re-sync.
              await setMode("local")
            }
            lastModelsDigest = digest
          }
        } catch {}
      }, 5_000)
      onCleanup(() => clearInterval(timer))
    })

    async function setMode(mode: ExecutionMode) {
      const res = await sdk.client.local.setMode({ mode })
      const status = res.data
      batch(() => {
        setStore({
          mode: status?.mode,
          enabled: status?.enabled ?? false,
          running: status?.running ?? false,
          airllm: status?.airllm,
          warning: status?.mode === "local" && !status?.running ? OLLAMA_NOT_RUNNING_MESSAGE : undefined,
        })
      })
      void load().catch(() => {})
    }

    const summary = createMemo(() => {
      const current = store.mode ?? "cloud"
      const selected = (decision?: RoleDecision) =>
        decision?.tag === "selected" ? `${decision.providerID}/${decision.modelID}` : undefined
      // Local mode has no planner; only include it in the chain for cloud/hybrid.
      const plannerRef = store.mode === "local" ? undefined : selected(store.roles["planner"])
      const coderRef = selected(store.roles["coder"])
      const engineLabel = store.airllm?.running ? "AirLLM" : store.running ? "Ollama" : undefined
      if (!engineLabel) return current
      if (plannerRef && coderRef) return `${current} • ${engineLabel} → ${plannerRef} → ${coderRef}`
      if (coderRef) return `${current} • ${engineLabel} → ${coderRef}`
      return `${current} • ${engineLabel}`
    })

    return {
      mode: createMemo(() => store.mode),
      enabled: createMemo(() => store.enabled),
      running: createMemo(() => store.running),
      engine: createMemo(() => store.airllm),
      role: (name: string) => createMemo(() => store.roles[name]),
      roles: () => store.roles,
      summary,
      warning: createMemo(() => store.warning),
      setMode,
      refresh,
    }
  },
})
