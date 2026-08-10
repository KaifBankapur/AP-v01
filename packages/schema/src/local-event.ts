export * as LocalEvent from "./local-event"

import { Schema } from "effect"
import { Event } from "./event"

export const ModeUpdated = Event.define({
  type: "local.mode.updated",
  schema: {
    mode: Schema.Literals(["cloud", "local", "hybrid"]),
  },
})

export const Definitions = Event.inventory(ModeUpdated)
