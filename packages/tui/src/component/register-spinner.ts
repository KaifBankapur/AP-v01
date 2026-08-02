import { getComponentCatalogue } from "@opentui/solid/components"
import { registerSpinner } from "opentui-spinner/solid"

export function registerAutopilotSpinner() {
  if (!getComponentCatalogue().spinner) registerSpinner()
}
