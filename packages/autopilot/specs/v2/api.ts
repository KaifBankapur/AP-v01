// @ts-nocheck

import { Autopilot } from "@autopilot-ai/core"
import { ReadTool } from "@autopilot-ai/core/tools"

const autopilot = Autopilot.make({})

autopilot.tool.add(ReadTool)

autopilot.tool.add({
  name: "bash",
  schema: {
    type: "object",
    properties: {
      command: {
        type: "string",
        description: "The command to run.",
      },
    },
    required: ["command"],
  },
  execute(input, ctx) {},
})

autopilot.auth.add({
  provider: "openai",
  type: "api",
  value: process.env.OPENAI_API_KEY,
})

autopilot.agent.add({
  name: "build",
  permissions: [],
  model: {
    id: "gpt-5-5",
    provider: "openai",
    variant: "xhigh",
  },
})

const sessionID = await autopilot.session.create({
  agent: "build",
})

autopilot.subscribe((event) => {
  console.log(event)
})

await autopilot.session.prompt({
  sessionID,
  text: "hey what is up",
})

await autopilot.session.prompt({
  sessionID,
  text: "what is up with this",
  files: [
    {
      mime: "image/png",
      uri: "data:image/png;base64,xxxx",
    },
  ],
})

await autopilot.session.wait()

console.log(await autopilot.session.messages(sessionID))
