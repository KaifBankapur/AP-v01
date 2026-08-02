import { Config } from "effect"

export function truthy(key: string) {
  const value = process.env[key]?.toLowerCase()
  return value === "true" || value === "1"
}

const copy = process.env["AUTOPILOT_EXPERIMENTAL_DISABLE_COPY_ON_SELECT"]
const fff = process.env["AUTOPILOT_DISABLE_FFF"]

function enabledByExperimental(key: string) {
  return process.env[key] === undefined ? truthy("AUTOPILOT_EXPERIMENTAL") : truthy(key)
}

export const Flag = {
  OTEL_EXPORTER_OTLP_ENDPOINT: process.env["OTEL_EXPORTER_OTLP_ENDPOINT"],
  OTEL_EXPORTER_OTLP_HEADERS: process.env["OTEL_EXPORTER_OTLP_HEADERS"],

  AUTOPILOT_AUTO_HEAP_SNAPSHOT: truthy("AUTOPILOT_AUTO_HEAP_SNAPSHOT"),
  AUTOPILOT_GIT_BASH_PATH: process.env["AUTOPILOT_GIT_BASH_PATH"],
  AUTOPILOT_CONFIG: process.env["AUTOPILOT_CONFIG"],
  AUTOPILOT_CONFIG_CONTENT: process.env["AUTOPILOT_CONFIG_CONTENT"],
  AUTOPILOT_DISABLE_AUTOUPDATE: truthy("AUTOPILOT_DISABLE_AUTOUPDATE"),
  AUTOPILOT_ALWAYS_NOTIFY_UPDATE: truthy("AUTOPILOT_ALWAYS_NOTIFY_UPDATE"),
  AUTOPILOT_DISABLE_PRUNE: truthy("AUTOPILOT_DISABLE_PRUNE"),
  AUTOPILOT_DISABLE_TERMINAL_TITLE: truthy("AUTOPILOT_DISABLE_TERMINAL_TITLE"),
  AUTOPILOT_SHOW_TTFD: truthy("AUTOPILOT_SHOW_TTFD"),
  AUTOPILOT_DISABLE_AUTOCOMPACT: truthy("AUTOPILOT_DISABLE_AUTOCOMPACT"),
  AUTOPILOT_DISABLE_MODELS_FETCH: truthy("AUTOPILOT_DISABLE_MODELS_FETCH"),
  AUTOPILOT_DISABLE_MOUSE: truthy("AUTOPILOT_DISABLE_MOUSE"),
  AUTOPILOT_FAKE_VCS: process.env["AUTOPILOT_FAKE_VCS"],
  AUTOPILOT_SERVER_PASSWORD: process.env["AUTOPILOT_SERVER_PASSWORD"],
  AUTOPILOT_SERVER_USERNAME: process.env["AUTOPILOT_SERVER_USERNAME"],
  AUTOPILOT_DISABLE_FFF: fff === undefined ? process.platform === "win32" : truthy("AUTOPILOT_DISABLE_FFF"),

  // Experimental
  AUTOPILOT_EXPERIMENTAL_FILEWATCHER: Config.boolean("AUTOPILOT_EXPERIMENTAL_FILEWATCHER").pipe(
    Config.withDefault(false),
  ),
  AUTOPILOT_EXPERIMENTAL_DISABLE_FILEWATCHER: Config.boolean("AUTOPILOT_EXPERIMENTAL_DISABLE_FILEWATCHER").pipe(
    Config.withDefault(false),
  ),
  AUTOPILOT_EXPERIMENTAL_DISABLE_COPY_ON_SELECT:
    copy === undefined ? process.platform === "win32" : truthy("AUTOPILOT_EXPERIMENTAL_DISABLE_COPY_ON_SELECT"),
  AUTOPILOT_MODELS_URL: process.env["AUTOPILOT_MODELS_URL"],
  AUTOPILOT_MODELS_PATH: process.env["AUTOPILOT_MODELS_PATH"],
  AUTOPILOT_DB: process.env["AUTOPILOT_DB"],

  AUTOPILOT_WORKSPACE_ID: process.env["AUTOPILOT_WORKSPACE_ID"],
  AUTOPILOT_EXPERIMENTAL_WORKSPACES: enabledByExperimental("AUTOPILOT_EXPERIMENTAL_WORKSPACES"),

  // Evaluated at access time (not module load) because tests, the CLI, and
  // external tooling set these env vars at runtime.
  get AUTOPILOT_DISABLE_PROJECT_CONFIG() {
    return truthy("AUTOPILOT_DISABLE_PROJECT_CONFIG")
  },
  get AUTOPILOT_EXPERIMENTAL_REFERENCES() {
    return enabledByExperimental("AUTOPILOT_EXPERIMENTAL_REFERENCES")
  },
  get AUTOPILOT_TUI_CONFIG() {
    return process.env["AUTOPILOT_TUI_CONFIG"]
  },
  get AUTOPILOT_CONFIG_DIR() {
    return process.env["AUTOPILOT_CONFIG_DIR"]
  },
  get AUTOPILOT_PURE() {
    return truthy("AUTOPILOT_PURE")
  },
  get AUTOPILOT_PERMISSION() {
    return process.env["AUTOPILOT_PERMISSION"]
  },
  get AUTOPILOT_PLUGIN_META_FILE() {
    return process.env["AUTOPILOT_PLUGIN_META_FILE"]
  },
  get AUTOPILOT_CLIENT() {
    return process.env["AUTOPILOT_CLIENT"] ?? "cli"
  },
}
