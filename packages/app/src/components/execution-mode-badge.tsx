import { Show } from "solid-js"
import { TooltipV2 } from "@autopilot-ai/ui/v2/tooltip-v2"
import { ButtonV2 } from "@autopilot-ai/ui/v2/button-v2"
import { useDialog } from "@autopilot-ai/ui/context/dialog"
import { useLanguage } from "@/context/language"
import { useExecution } from "@/context/execution"

export function ExecutionModeBadge() {
  const execution = useExecution()
  const language = useLanguage()
  const dialog = useDialog()

  return (
    <Show when={execution.mode()}>
      {(mode) => (
        <TooltipV2
          placement="top"
          gutter={4}
          value={
            <>
              <span class="font-medium">{language.t(`execution.mode.${mode()}`)}</span>
              <span class="opacity-70">{execution.summary()}</span>
            </>
          }
        >
          <ButtonV2
            data-action="execution-mode"
            variant="ghost-muted"
            size="normal"
            class="min-w-0 max-w-[220px] justify-start ![font-weight:440] group"
            style={{ height: "28px" }}
            onClick={() => {
              void import("@/components/dialog-execution-mode").then((x) => dialog.show(() => <x.DialogExecutionMode />))
            }}
          >
            <span class="size-1.5 shrink-0 rounded-full bg-current opacity-60" />
            <span class="truncate leading-4 capitalize">{mode()}</span>
          </ButtonV2>
        </TooltipV2>
      )}
    </Show>
  )
}
