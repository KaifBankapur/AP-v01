import { Context } from "effect"
import type { InstanceContext } from "@/project/instance-context"
import type { WorkspaceV2 } from "@autopilot-ai/core/workspace"

export const InstanceRef = Context.Reference<InstanceContext | undefined>("~autopilot/InstanceRef", {
  defaultValue: () => undefined,
})

export const WorkspaceRef = Context.Reference<WorkspaceV2.ID | undefined>("~autopilot/WorkspaceRef", {
  defaultValue: () => undefined,
})
