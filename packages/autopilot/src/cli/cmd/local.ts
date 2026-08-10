import { Effect, Option } from "effect"
import { effectCmd, fail } from "../effect-cmd"
import { UI } from "../ui"

export const LocalCommand = effectCmd({
  command: "local [action]",
  describe: "manage local AI (Ollama) configuration",
  builder: (yargs) =>
    yargs
      .positional("action", {
        describe: "action to run: status (default), enable, disable, endpoint, mode",
        type: "string",
        choices: ["status", "enable", "disable", "endpoint", "mode"],
      })
      .option("endpoint", {
        describe: "Ollama endpoint URL, used with the `endpoint` action",
        type: "string",
      })
      .option("mode", {
        describe: "AI mode, used with the `mode` action",
        type: "string",
        choices: ["cloud", "local", "hybrid"],
      }),
  handler: Effect.fn("Cli.local")(function* (args) {
    const { Local } = yield* Effect.promise(() => import("@/local/local"))
    const local = yield* Local.Service

    switch (args.action ?? "status") {
      case "status": {
        const s = yield* local.status()
        UI.println(UI.Style.TEXT_NORMAL_BOLD + "Local AI" + UI.Style.TEXT_NORMAL)
        UI.println(`  mode:      ${s.mode}${s.enabled ? "" : UI.Style.TEXT_DIM + " (disabled)" + UI.Style.TEXT_NORMAL}`)
        UI.println(`  enabled:   ${s.enabled ? "yes" : "no"}`)
        const version = Option.isSome(s.version) ? `running (v${s.version.value.version})` : "not running"
        UI.println(`  ollama:    ${s.endpoint} ${version}`)
        const models = Option.getOrElse(s.models, () => [])
        if (models.length === 0) {
          UI.println(`  models:    none installed`)
        } else {
          UI.println(`  models:    ${models.length} installed`)
          for (const model of models) {
            const size =
              model.size >= 1024 ** 3
                ? `${(model.size / 1024 ** 3).toFixed(1)} GB`
                : `${(model.size / 1024 ** 2).toFixed(1)} MB`
            const params = model.details?.parameter_size ? `, ${model.details.parameter_size}` : ""
            const quant = model.details?.quantization_level ? `, ${model.details.quantization_level}` : ""
            UI.println(`    - ${model.name} (${size}${params}${quant})`)
          }
        }
        UI.println(`  autoStart: ${s.autoStart ? "yes" : "no"}`)
        return
      }
      case "enable":
        yield* local.write({ enabled: true })
        UI.println(UI.Style.TEXT_SUCCESS_BOLD + "Local AI enabled" + UI.Style.TEXT_NORMAL)
        return
      case "disable":
        yield* local.write({ enabled: false })
        UI.println(UI.Style.TEXT_SUCCESS_BOLD + "Local AI disabled" + UI.Style.TEXT_NORMAL)
        return
      case "endpoint": {
        if (!args.endpoint) return yield* fail("Usage: autopilot local endpoint <url>")
        yield* local.write({ ollama: { endpoint: args.endpoint } })
        UI.println(UI.Style.TEXT_SUCCESS_BOLD + `Ollama endpoint set to ${args.endpoint}` + UI.Style.TEXT_NORMAL)
        return
      }
      case "mode": {
        if (!args.mode) return yield* fail("Usage: autopilot local mode <cloud|local|hybrid>")
        yield* local.write({ mode: args.mode })
        UI.println(UI.Style.TEXT_SUCCESS_BOLD + `Local AI mode set to ${args.mode}` + UI.Style.TEXT_NORMAL)
        if (args.mode === "local") {
          const s = yield* local.status()
          if (!s.running) {
            UI.println(UI.Style.TEXT_WARNING_BOLD + Local.OLLAMA_NOT_RUNNING_MESSAGE + UI.Style.TEXT_NORMAL)
          }
        }
        return
      }
    }
  }),
})
