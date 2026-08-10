import { createSimpleContext } from "@autopilot-ai/ui/context"
import type { ExecutionRoleResponse, LocalGetResponse } from "@autopilot-ai/sdk/v2"
import { batch, createEffect, createMemo, onCleanup } from "solid-js"
import { createStore } from "solid-js/store"
import { useSDK } from "./sdk"

export type ExecutionMode = "cloud" | "local" | "hybrid"

export type EngineHealth = NonNullable<LocalGetResponse["airllm"]>

type RoleDecision = NonNullable<ExecutionRoleResponse>

type Store = {
  mode?: ExecutionMode
  enabled: boolean
  running: boolean
  endpoint?: string
  airllm?: EngineHealth
  roles: Partial<Record<string, RoleDecision>>
  loading: boolean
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
      loading: false,
    })

    const load = async () => {
      const client = sdk().client
      const status = await client.local.get({ directory: sdk().directory }).then((res) => res.data)
      const order = rolesForMode(status?.mode)
      const roleResults = await Promise.all(
        order.map((role) => client.execution.role({ role, directory: sdk().directory }).then((res) => res.data)),
      )
      batch(() => {
        setStore({
          mode: status?.mode,
          enabled: status?.enabled ?? false,
          running: status?.running ?? false,
          endpoint: status?.endpoint,
          airllm: status?.airllm,
          roles: Object.fromEntries(order.map((role, index) => [role, roleResults[index]])) as Store["roles"],
          loading: false,
          warning: status?.mode === "local" && !status?.running ? OLLAMA_NOT_RUNNING_MESSAGE : undefined,
        })
      })
    }

    createEffect(() => {
      const directory = sdk().directory
      if (!directory) return
      setStore("loading", true)
      load().catch(() => {
        setStore("loading", false)
      })
    })

    const refresh = () => load().catch(() => undefined)

    const unsub = sdk().event.listen((e) => {
      if (e.details.type === "local.mode.updated") refresh()
    })
    onCleanup(unsub)

    // While local mode is active and Ollama is down, keep probing so the UI
    // notices the moment the user starts the daemon and local models come up.
    createEffect(() => {
      if (store.mode !== "local" || store.running) return
      const timer = setInterval(() => void refresh(), 3000)
      onCleanup(() => clearInterval(timer))
    })

    const setMode = async (mode: ExecutionMode) => {
      setStore("mode", mode)
      try {
        const res = await sdk().client.local.setMode({ mode, directory: sdk().directory })
        const status = res.data
        batch(() => {
          setStore({
            mode: status?.mode,
            enabled: status?.enabled ?? false,
            running: status?.running ?? false,
            endpoint: status?.endpoint,
            airllm: status?.airllm,
            warning: status?.mode === "local" && !status?.running ? OLLAMA_NOT_RUNNING_MESSAGE : undefined,
          })
        })
        await refresh()
      } catch (error) {
        setStore("mode", undefined)
        throw error
      }
    }

    const mode = createMemo(() => store.mode)
    const enabled = createMemo(() => store.enabled)
    const running = createMemo(() => store.running)
    const role = (name: string) => createMemo(() => store.roles[name])
    const engine = createMemo(() => store.airllm)
    const loading = createMemo(() => store.loading)
    const warning = createMemo(() => store.warning)

    const summary = createMemo(() => {
      const current = store.mode ?? "cloud"
      // Local mode has no planner; only include it in the chain for cloud/hybrid.
      const planner = store.mode === "local" ? undefined : store.roles["planner"]
      const coder = store.roles["coder"]
      const selected = (decision?: RoleDecision) =>
        decision?.tag === "selected" ? `${decision.providerID}/${decision.modelID}` : undefined
      const plannerRef = selected(planner)
      const coderRef = selected(coder)
      const engineLabel = store.airllm?.running ? "AirLLM" : store.running ? "Ollama" : undefined
      if (!engineLabel) return current
      if (plannerRef && coderRef) return `${current} • ${engineLabel} → ${plannerRef} → ${coderRef}`
      if (coderRef) return `${current} • ${engineLabel} → ${coderRef}`
      return `${current} • ${engineLabel}`
    })

    return {
      mode,
      enabled,
      running,
      loading,
      engine,
      role,
      summary,
      setMode,
      refresh,
      warning,
      roles: () => store.roles,
    }
  },
})

export type ExecutionSelection = ReturnType<typeof useExecution>
