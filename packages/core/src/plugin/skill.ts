/// <reference path="../markdown.d.ts" />

export * as SkillPlugin from "./skill"

import { define } from "./internal"
import { Effect } from "effect"
import { AbsolutePath } from "../schema"
import { SkillV2 } from "../skill"
import customizeAutopilotContent from "./skill/customize-autopilot.md" with { type: "text" }

export const CustomizeAutopilotContent = customizeAutopilotContent

export const Plugin = define({
  id: "skill",
  effect: Effect.fn(function* (ctx) {
    yield* ctx.skill.transform((draft) => {
      draft.source(
        SkillV2.EmbeddedSource.make({
          type: "embedded",
          skill: SkillV2.Info.make({
            name: "customize-autopilot",
            description:
              "Use ONLY when the user is editing or creating autopilot's own configuration: autopilot.json, autopilot.jsonc, files under .autopilot/, or files under ~/.config/autopilot/. Also use when creating or fixing autopilot agents, subagents, commands, skills, plugins, MCP servers, or permission rules. Do not use for the user's own application code, or for any project that is not configuring autopilot itself.",
            location: AbsolutePath.make("/builtin/customize-autopilot.md"),
            content: CustomizeAutopilotContent,
          }),
        }),
      )
    })
  }),
})
