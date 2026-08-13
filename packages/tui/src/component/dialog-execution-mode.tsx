import { useLocal } from "../context/local"
import { createMemo } from "solid-js"
import { DialogSelect, type DialogSelectOption } from "../ui/dialog-select"
import { useDialog } from "../ui/dialog"
import { useToast } from "../ui/toast"
import { useExecution, MODES, type ExecutionMode } from "../context/execution"
import type { ExecutionRoleResponse } from "@autopilot-ai/sdk/v2"

type Value = { type: "mode"; mode: ExecutionMode } | { type: "role"; role: string }

export function DialogExecutionMode() {
  const execution = useExecution()
  const dialog = useDialog()
  const toast = useToast()
  const local = useLocal()

  function selectMode(mode: ExecutionMode) {
    dialog.clear()
    void execution
      .setMode(mode)
      .then(() => {
        const warning = execution.warning()
        if (warning) {
          toast.show({
            message: warning,
            variant: "warning",
            duration: 5000,
          })
          return
        }
        toast.show({
          message: `Execution mode set to ${mode}`,
          variant: "info",
          duration: 3000,
        })
        // --- AUTOSWITCH: update the selected model based on the new mode ---
        const newMode = mode
        if (newMode === "local") {
          const coder = execution.role("coder")()
          if (coder?.tag === "selected") {
            // Ensure an agent is selected so model.set() works
            const currentAgent = local.agent.current()
            if (!currentAgent) {
              const firstAgent = local.agent.list().at(0)
              if (firstAgent) void local.agent.set(firstAgent.name)
            }
            void local.model.set(
              { providerID: coder.providerID, modelID: coder.modelID },
              { recent: true }
            )
          }
        } else if (newMode === "hybrid") {
          const planner = execution.role("planner")()
          if (planner?.tag === "selected") {
            const currentAgent = local.agent.current()
            if (!currentAgent) {
              const firstAgent = local.agent.list().at(0)
              if (firstAgent) void local.agent.set(firstAgent.name)
            }
            void local.model.set(
              { providerID: planner.providerID, modelID: planner.modelID },
              { recent: true }
            )
          }
        }
        // cloud mode: keep the current model (no change)
      })
      .catch(() => {
        toast.show({
          message: `Failed to set execution mode to ${mode}`,
          variant: "error",
          duration: 3000,
        })
      })
  }

  function roleDetails(decision: ExecutionRoleResponse | undefined): string[] {
    if (!decision) return ["Resolving…"]
    return decision.plan.map((step) => `${step.status === "selected" ? "✓" : "✗"} ${step.ref} — ${step.detail}`)
  }

  function roleOption(role: string): DialogSelectOption<Value> {
    const decision = execution.role(role)()
    const label = decision?.tag === "selected" ? `${decision.providerID}/${decision.modelID}` : "No model available"
    return {
      value: { type: "role", role },
      title: role,
      description: label,
      details: roleDetails(decision),
      category: "Roles",
      onSelect() {
        if (decision?.tag === "unavailable") {
          toast.show({
            message: `${role}: ${decision.reason}`,
            variant: "warning",
            duration: 4000,
          })
          return
        }
        dialog.clear()
      },
    }
  }

  const current = createMemo(() => execution.mode() ?? "cloud")

  const options = createMemo(() => {
    const roles = current() === "local" ? ["coder"] : ["planner", "coder"]
    return [
      ...MODES.map(
        (mode): DialogSelectOption<Value> => ({
          value: { type: "mode", mode },
          title: mode === "cloud" ? "Cloud" : mode === "local" ? "Local" : "Hybrid",
          description:
            mode === "cloud"
              ? "All requests route to cloud providers"
              : mode === "local"
                ? "Run models on this machine"
                : "Cloud-first with local fallback",
          category: "Mode",
          onSelect() {
            selectMode(mode)
          },
        }),
      ),
      ...roles.map(roleOption),
    ]
  })

  return (
    <DialogSelect<Value>
      options={options()}
      flat={true}
      skipFilter={true}
      title="Execution mode"
      placeholder="Search mode or role"
      current={{ type: "mode", mode: current() }}
    />
  )
}
