import path from "path"

process.env.AUTOPILOT_DB = ":memory:"
process.env.AUTOPILOT_MODELS_PATH = path.join(import.meta.dir, "plugin", "fixtures", "models-dev.json")
process.env.AUTOPILOT_DISABLE_MODELS_FETCH = "true"
