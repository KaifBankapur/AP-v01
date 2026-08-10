import { testRender } from "@opentui/solid"

const B = "#5c5c5c" // borderSubtle
const G = "#242424" // backgroundElement
const FG = "#fafafa"
const MUTED = "#aeaeae"

// Replicates routes/session/index.tsx:1320-1363 (wrapper around Prompt)
// + component/prompt/index.tsx:1383-1515 (rounded card).
const setup = await testRender(
  () => (
    <>
      <box width={52} height={9} flexDirection="column" justifyContent="flex-end">
        <box flexShrink={0}>
          <box width="100%" border borderStyle="rounded" borderColor={B} backgroundColor={G}>
            <box
              paddingLeft={2}
              paddingRight={2}
              flexShrink={0}
              flexGrow={1}
              width="100%"
              backgroundColor={G}
            >
              <text fg={FG}>Ask anything...</text>
              <box flexDirection="row" flexShrink={0} paddingTop={1} gap={1} justifyContent="space-between">
                <text fg={FG}>• Plan · Model · Provider</text>
              </box>
            </box>
          </box>
        </box>
      </box>
    </>
  ),
  { width: 52, height: 9 },
)

await setup.waitForVisualIdle?.()
await setup.flush?.()
console.log(setup.captureCharFrame())
;(setup as any).renderer?.destroy?.()
process.exit(0)
