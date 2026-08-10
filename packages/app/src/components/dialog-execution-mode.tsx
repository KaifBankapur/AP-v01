import { Component, createMemo, For, Show } from "solid-js"
import { Dialog } from "@autopilot-ai/ui/dialog"
import { List } from "@autopilot-ai/ui/list"
import { Switch } from "@autopilot-ai/ui/switch"
import { useLanguage } from "@/context/language"
import { useExecution, MODES, type ExecutionMode } from "@/context/execution"
import { showToast } from "@/utils/toast"

export const DialogExecutionMode: Component = () => {
  const execution = useExecution()
  const language = useLanguage()

  const roles = createMemo(() => {
    const list = execution.roles()
    return Object.entries(list)
      .filter(([role]) => !(execution.mode() === "local" && role === "planner"))
      .map(([role, decision]) => ({
        role,
        model:
          decision?.tag === "selected" ? `${decision.providerID}/${decision.modelID}` : language.t("execution.role.unavailable"),
        unavailable: decision?.tag === "unavailable",
      }))
      .sort((a, b) => a.role.localeCompare(b.role))
  })

  const setMode = async (mode: ExecutionMode) => {
    await execution.setMode(mode)
    const warning = execution.warning()
    if (warning) {
      showToast({ title: warning, variant: "error" })
      return
    }
    showToast({
      title: language.t("toast.execution.mode.title", { mode: language.t(`execution.mode.${mode}`) }),
      variant: "success",
    })
  }

  return (
    <Dialog
      title={language.t("dialog.execution.title")}
      description={language.t("dialog.execution.description")}
    >
      <div class="flex flex-col px-3 pb-2 gap-2">
        <span class="text-12-regular text-text-weaker">{language.t("dialog.execution.mode.label")}</span>
        <div class="flex flex-col gap-1">
          {MODES.map((mode) => {
            const active = () => execution.mode() === mode
            return (
              <button
                class="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-surface-raised-hover data-[active=true]:bg-surface-raised"
                data-active={active()}
                onClick={() => {
                  void setMode(mode).catch(() =>
                    showToast({
                      title: language.t("toast.execution.mode.failed.title"),
                      variant: "error",
                    }),
                  )
                }}
              >
                <span class="text-13-regular text-text">{language.t(`execution.mode.${mode}`)}</span>
                <Switch checked={active()} onChange={() => undefined} />
              </button>
            )
          })}
        </div>
        <Show when={execution.warning()}>
          <div class="flex items-start gap-2 px-3 py-2 rounded-lg bg-surface-raised-hover text-v2-state-fg-warning text-12-regular">
            {execution.warning()}
          </div>
        </Show>
      </div>
      <div class="flex flex-col px-3 pb-2 gap-2">
        <span class="text-12-regular text-text-weaker">{language.t("dialog.execution.roles.label")}</span>
        <div class="flex flex-col gap-1">
          <For each={roles()}>
            {(item) => (
              <div class="flex items-center justify-between px-3 py-2">
                <span class="text-13-regular text-text capitalize">{item.role}</span>
                <Show
                  when={!item.unavailable}
                  fallback={<span class="text-11-regular text-text-weaker">{item.model}</span>}
                >
                  <span class="text-11-regular text-text">{item.model}</span>
                </Show>
              </div>
            )}
          </For>
        </div>
      </div>
    </Dialog>
  )
}
