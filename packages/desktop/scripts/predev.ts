import { $ } from "bun"

await $`bun ./scripts/copy-icons.ts ${process.env.AUTOPILOT_CHANNEL ?? "dev"}`

await $`cd ../autopilot && bun script/build-node.ts`
