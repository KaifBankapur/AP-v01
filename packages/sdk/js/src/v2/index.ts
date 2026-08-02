export * from "./client.js"
export * from "./server.js"

import { createAutopilotClient } from "./client.js"
import { createAutopilotServer } from "./server.js"
import type { ServerOptions } from "./server.js"

export * as data from "./data.js"

export async function createAutopilot(options?: ServerOptions) {
  const server = await createAutopilotServer({
    ...options,
  })

  const client = createAutopilotClient({
    baseUrl: server.url,
  })

  return {
    client,
    server,
  }
}
