import { Flag } from "@autopilot-ai/core/flag/flag"
import { Effect } from "effect"
import path from "path"

const preserveExerciseGlobalRoot = !!process.env.AUTOPILOT_HTTPAPI_EXERCISE_GLOBAL
export const exerciseGlobalRoot =
  process.env.AUTOPILOT_HTTPAPI_EXERCISE_GLOBAL ??
  path.join(process.env.TMPDIR ?? "/tmp", `autopilot-httpapi-global-${process.pid}`)
process.env.XDG_DATA_HOME = path.join(exerciseGlobalRoot, "data")
process.env.XDG_CONFIG_HOME = path.join(exerciseGlobalRoot, "config")
process.env.XDG_STATE_HOME = path.join(exerciseGlobalRoot, "state")
process.env.XDG_CACHE_HOME = path.join(exerciseGlobalRoot, "cache")
process.env.AUTOPILOT_DISABLE_SHARE = "true"
export const exerciseConfigDirectory = path.join(exerciseGlobalRoot, "config", "autopilot")
export const exerciseDataDirectory = path.join(exerciseGlobalRoot, "data", "autopilot")

const preserveExerciseDatabase = !!process.env.AUTOPILOT_HTTPAPI_EXERCISE_DB
export const exerciseDatabasePath =
  process.env.AUTOPILOT_HTTPAPI_EXERCISE_DB ??
  path.join(process.env.TMPDIR ?? "/tmp", `autopilot-httpapi-exercise-${process.pid}.db`)
process.env.AUTOPILOT_DB = exerciseDatabasePath
Flag.AUTOPILOT_DB = exerciseDatabasePath

export const original = {
  AUTOPILOT_SERVER_PASSWORD: Flag.AUTOPILOT_SERVER_PASSWORD,
  AUTOPILOT_SERVER_USERNAME: Flag.AUTOPILOT_SERVER_USERNAME,
}

export const cleanupExercisePaths = Effect.promise(async () => {
  const fs = await import("fs/promises")
  if (!preserveExerciseDatabase) {
    await Promise.all(
      [exerciseDatabasePath, `${exerciseDatabasePath}-wal`, `${exerciseDatabasePath}-shm`].map((file) =>
        fs.rm(file, { force: true }).catch(() => undefined),
      ),
    )
  }
  if (!preserveExerciseGlobalRoot)
    await fs.rm(exerciseGlobalRoot, { recursive: true, force: true }).catch(() => undefined)
})
