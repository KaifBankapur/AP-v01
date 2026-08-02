import { run as runTui, type TuiInput } from "@autopilot-ai/tui"
import { Global } from "@autopilot-ai/core/global"
import { AppNodeBuilder } from "@autopilot-ai/core/effect/app-node-builder"
import { Effect } from "effect"

export function run(input: TuiInput) {
  return runTui(input).pipe(Effect.provide(AppNodeBuilder.build(Global.node)))
}
