import { Component, createMemo, createResource, For, Show } from "solid-js"
import { Dialog } from "@autopilot-ai/ui/dialog"
import { Select } from "@autopilot-ai/ui/select"
import { Switch } from "@autopilot-ai/ui/switch"
import { useExecution, MODES, type ExecutionMode } from "@/context/execution"
import { useLanguage } from "@/context/language"
import { useSDK } from "@/context/sdk"
import { showToast } from "@/utils/toast"

export const DialogExecutionMode: Component = () => {
  const execution = useExecution()
  const language = useLanguage()
  const sdk = useSDK()

  const [candidates] = createResource(
    () => sdk().directory,
    (directory) => sdk().client.execution.candidates({ directory }).then((res) => res.data?.candidates ?? []),
    { initialValue: [] },
  )

  const modelOptions = createMemo(() => {
    const mode = execution.mode()
    return candidates()
      .filter((c) => {
        if (!c.available) return false
        if (mode === "local") return c.local
        if (mode === "cloud") return !c.local
        return true
      })
      .map((c) => ({ ...c, value: `${c.providerID}/${c.modelID}` }))
  })

  const roles = createMemo(() => {
    const list = execution.roles()
    return Object.entries(list)
      .filter(([role]) => !(execution.mode() === "local" && role === "planner"))
      .map(([role, decision]) => ({
        role,
        ref: decision?.tag === "selected" ? `${decision.providerID}/${decision.modelID}` : undefined,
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

  const setRoleModel = async (role: string, ref?: string) => {
    await execution.setRoleModel(role, ref)
  }

  return (
    <Dialog title={language.t("dialog.execution.title")} description={language.t("dialog.execution.description")}>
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
              <div class="flex items-center justify-between gap-2 px-3 py-2">
                <span class="text-13-regular text-text capitalize">{item.role}</span>
                <Select
                  options={modelOptions()}
                  current={modelOptions().find((option) => option.value === item.ref)}
                  value={(option) => option.value}
                  label={(option) => option.value}
                  placeholder={language.t("execution.role.unavailable")}
                  variant="secondary"
                  size="small"
                  triggerVariant="settings"
                  triggerStyle={{ "min-width": "180px" }}
                  onSelect={(option) => {
                    const value = option?.value
                    void setRoleModel(item.role, value).catch(() =>
                      showToast({ title: language.t("toast.execution.mode.failed.title"), variant: "error" }),
                    )
                  }}
                />
              </div>
            )}
          </For>
        </div>
      </div>
    </Dialog>
  )
}
