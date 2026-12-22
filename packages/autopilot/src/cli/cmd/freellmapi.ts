import { Effect } from "effect"
import type { ConfigV1 } from "@autopilot-ai/core/v1/config/config"
import { FreeLLMAPI } from "@/provider/freellmapi"
import { Config } from "@/config/config"
import { errorMessage } from "@/util/error"
import { CliError, effectCmd, fail } from "../effect-cmd"
import { UI } from "../ui"

const DEFAULT_MODEL = "auto"
const SMALL_MODEL = "auto"

export const FreeLLMAPICommand = effectCmd({
  command: "freellmapi [action]",
  describe: "configure FreeLLMAPI for unlimited coding in the CLI and IDE",
  instance: false,
  builder: (yargs) =>
    yargs
      .positional("action", {
        describe: "action to run: setup (default), status, models, use",
        type: "string",
        choices: ["setup", "status", "models", "use"],
      })
      .option("url", {
        describe: "FreeLLMAPI gateway URL (default: http://127.0.0.1:31415/v1)",
        type: "string",
      })
      .option("api-key", {
        describe: "FreeLLMAPI API key (defaults to FREELLMAPI_API_KEY)",
        type: "string",
      })
      .option("model", {
        describe: `default model id (default: ${DEFAULT_MODEL})`,
        type: "string",
      })
      .option("no-default", {
        describe: "do not change the global default model",
        type: "boolean",
      }),
  handler: Effect.fn("Cli.freellmapi")(function* (args) {
    const config = yield* Config.Service
    const global = yield* config.getGlobal()
    const provider = global.provider?.["freellmapi"]
    const savedBaseURL = provider?.options?.baseURL
    const savedApiKey = provider?.options?.apiKey
    const baseURL = FreeLLMAPI.baseURL(
      args.url ??
        (typeof savedBaseURL === "string" && savedBaseURL.trim() !== ""
          ? savedBaseURL
          : (process.env["FREELLMAPI_BASE_URL"] ?? FreeLLMAPI.DEFAULT_BASE_URL)),
    )
    const apiKey =
      args.apiKey ??
      process.env["FREELLMAPI_API_KEY"] ??
      (typeof savedApiKey === "string" && savedApiKey.trim() !== "" ? savedApiKey : undefined)

    const load = Effect.tryPromise({
      try: () => FreeLLMAPI.models({ baseURL, apiKey }),
      catch: (error) =>
        new CliError({
          message: `Could not read the FreeLLMAPI model catalog at ${baseURL}.\n${errorMessage(error)}`,
        }),
    })

    switch (args.action ?? "setup") {
      case "status": {
        UI.println(UI.Style.TEXT_NORMAL_BOLD + "FreeLLMAPI" + UI.Style.TEXT_NORMAL)
        UI.println(`  configured: ${provider ? "yes" : "no"}`)
        UI.println(`  gateway:    ${baseURL}`)
        UI.println(`  api key:    ${apiKey ? mask(apiKey) : UI.Style.TEXT_WARNING + "not set" + UI.Style.TEXT_NORMAL}`)
        UI.println(`  model:      ${global.model ?? UI.Style.TEXT_DIM + "not set" + UI.Style.TEXT_NORMAL}`)
        UI.println(`  small:      ${global.small_model ?? UI.Style.TEXT_DIM + "not set" + UI.Style.TEXT_NORMAL}`)
        const result = yield* load.pipe(
          Effect.match({
            onFailure: (error) => ({ ok: false as const, error }),
            onSuccess: (models) => ({ ok: true as const, models }),
          }),
        )
        if (!result.ok) {
          UI.println(`  catalog:    ${UI.Style.TEXT_DANGER + result.error.message.split("\n")[0] + UI.Style.TEXT_NORMAL}`)
          return
        }
        UI.println(`  catalog:    ${result.models.length} models`)
        return
      }
      case "models": {
        const catalog = yield* load
        const sorted = [...catalog].sort((a, b) => a.id.localeCompare(b.id))
        for (const model of sorted) {
          process.stdout.write(`${model.id}\n`)
        }
        return
      }
      case "use": {
        if (!provider) return yield* fail("FreeLLMAPI is not configured yet. Run: autopilot freellmapi setup")
        const model = args.model ?? DEFAULT_MODEL
        const result = yield* load.pipe(
          Effect.match({
            onFailure: (error) => ({ ok: false as const, error }),
            onSuccess: (models) => ({ ok: true as const, models }),
          }),
        )
        if (result.ok && !result.models.some((item) => item.id === model)) {
          return yield* fail(`Model not found in FreeLLMAPI: ${model}\nTry: autopilot freellmapi models`)
        }
        yield* config.updateGlobal({ model: `freellmapi/${model}` })
        UI.println(UI.Style.TEXT_SUCCESS_BOLD + `Default model set to freellmapi/${model}` + UI.Style.TEXT_NORMAL)
        return
      }
      case "setup": {
        const catalog = yield* load
        const requested = args.model ?? DEFAULT_MODEL
        const chosen =
          catalog.find((model) => model.id === requested)?.id ??
          catalog.find((model) => model.id === "auto")?.id ??
          catalog[0]?.id
        if (!chosen) {
          return yield* fail(`No usable models found at ${baseURL}. Start FreeLLMAPI and make sure a model is available.`)
        }
        if (args.model && chosen !== args.model) {
          return yield* fail(`Model not found in FreeLLMAPI: ${args.model}\nTry: autopilot freellmapi models`)
        }
        const small = [SMALL_MODEL, "auto/fast"].find((id) => catalog.some((model) => model.id === id)) ?? chosen
        const patch: ConfigV1.Info = {
          provider: {
            freellmapi: {
              name: "FreeLLMAPI",
              npm: "@ai-sdk/openai-compatible",
              api: baseURL,
              env: ["FREELLMAPI_API_KEY"],
              options: { baseURL, apiKey },
            },
          },
          ...(args.noDefault
            ? {}
            : {
                model: `freellmapi/${chosen}`,
                small_model: `freellmapi/${small}`,
              }),
        }
        const result = yield* config.updateGlobal(patch)
        UI.println(UI.Style.TEXT_SUCCESS_BOLD + "FreeLLMAPI configured" + UI.Style.TEXT_NORMAL)
        UI.println(`  gateway:  ${baseURL}`)
        UI.println(`  models:   ${catalog.length} available`)
        if (!args.noDefault) {
          UI.println(`  default:  freellmapi/${chosen}`)
          UI.println(`  small:    freellmapi/${small}`)
        }
        if (!result.changed) UI.println(UI.Style.TEXT_DIM + "  config already up to date" + UI.Style.TEXT_NORMAL)
        UI.println(
          UI.Style.TEXT_DIM +
            "The CLI and the IDE extension both read this global Autopilot config. Reload the IDE extension after setup." +
            UI.Style.TEXT_NORMAL,
        )
        return
      }
    }
  }),
})

function mask(key: string) {
  if (key.length <= 8) return "***"
  return `${key.slice(0, 4)}…${key.slice(-4)}`
}
