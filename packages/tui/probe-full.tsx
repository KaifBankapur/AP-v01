import { testRender } from "@opentui/solid"
import { HorizontalDivider, RoundedCardBorder } from "./src/ui/design"

const BKG = "#080808" // background
const PANEL = "#161616" // backgroundPanel (sidebar)
const ELEM = "#242424" // backgroundElement (card fill)
const SUB = "#5c5c5c" // borderSubtle
const MUTED = "#aeaeae"
const FG = "#fafafa"

const setup = await testRender(
  () => (
    <box width={110} height={30} flexDirection="row" backgroundColor={BKG}>
      <box width={42} height="100%" backgroundColor={PANEL} />
      <box flexGrow={1} minHeight={0} paddingBottom={1} paddingLeft={2} paddingRight={2} gap={1}>
        <box paddingTop={1} flexDirection="row" justifyContent="space-between" flexShrink={0}>
          <text fg={MUTED}>AutoPilot</text>
          <box gap={2} flexDirection="row">
            <text fg={MUTED}>Plan</text>
            <text fg={FG}>model</text>
            <text fg={MUTED}>cloud</text>
          </box>
        </box>
        <box height={1} flexShrink={0} border={["bottom"]} borderColor={SUB} customBorderChars={HorizontalDivider} />
        <box flexGrow={1} flexDirection="column" justifyContent="flex-end">
          <text fg={MUTED}>  You: round the prompt card</text>
          <text fg={FG}>  Assistant: done</text>
        </box>
        <box flexShrink={0}>
          <box
            width="100%"
            border
            borderStyle="rounded"
            borderColor={BKG}
            customBorderChars={RoundedCardBorder}
            backgroundColor={ELEM}
          >
            <box paddingLeft={2} paddingRight={2} flexShrink={0} flexGrow={1} width="100%" backgroundColor={ELEM}>
              <text fg={FG}>Ask anything...</text>
              <box flexDirection="row" flexShrink={0} paddingTop={1} gap={1} justifyContent="space-between">
                <text fg={FG}>• Plan · Model · Provider</text>
              </box>
            </box>
          </box>
        </box>
      </box>
    </box>
  ),
  { width: 110, height: 30 },
)

await setup.waitForVisualIdle?.()
await setup.flush?.()
console.log(setup.captureCharFrame())
;(setup as any).renderer?.destroy?.()
process.exit(0)
