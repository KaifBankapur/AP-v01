import { $ } from "bun"
import semver from "semver"
import path from "path"

const rootPkgPath = path.resolve(import.meta.dir, "../../../package.json")
const rootPkg = await Bun.file(rootPkgPath).json()
const expectedBunVersion = rootPkg.packageManager?.split("@")[1]

const autopilotPkgPath = path.resolve(import.meta.dir, "../../autopilot/package.json")
const autopilotPkg = await Bun.file(autopilotPkgPath).json()

if (!expectedBunVersion) {
  throw new Error("packageManager field not found in root package.json")
}

// relax version requirement
const expectedBunVersionRange = `^${expectedBunVersion}`

if (!semver.satisfies(process.versions.bun, expectedBunVersionRange)) {
  throw new Error(`This script requires bun@${expectedBunVersionRange}, but you are using bun@${process.versions.bun}`)
}

const env = {
  AUTOPILOT_CHANNEL: process.env["AUTOPILOT_CHANNEL"],
  AUTOPILOT_BUMP: process.env["AUTOPILOT_BUMP"],
  AUTOPILOT_VERSION: process.env["AUTOPILOT_VERSION"],
  AUTOPILOT_RELEASE: process.env["AUTOPILOT_RELEASE"],
}
const CHANNEL = await (async () => {
  if (env.AUTOPILOT_CHANNEL) return env.AUTOPILOT_CHANNEL
  if (env.AUTOPILOT_BUMP) return "latest"
  if (env.AUTOPILOT_VERSION && !env.AUTOPILOT_VERSION.startsWith("0.0.0-")) return "latest"
  return await $`git branch --show-current`.text().then((x) => x.trim())
})()
const IS_PREVIEW = CHANNEL !== "latest"

const VERSION = await (async () => {
  if (env.AUTOPILOT_VERSION) return env.AUTOPILOT_VERSION
  if (IS_PREVIEW) return `${autopilotPkg.version}-${new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "")}`
  const version = await fetch("https://registry.npmjs.org/autopilot-ai/latest")
    .then((res) => {
      if (!res.ok) throw new Error(res.statusText)
      return res.json()
    })
    .then((data: any) => data.version)
  const [major, minor, patch] = version.split(".").map((x: string) => Number(x) || 0)
  const t = env.AUTOPILOT_BUMP?.toLowerCase()
  if (t === "major") return `${major + 1}.0.0`
  if (t === "minor") return `${major}.${minor + 1}.0`
  return `${major}.${minor}.${patch + 1}`
})()

const bot = ["actions-user", "autopilot", "autopilot-agent[bot]"]
const teamPath = path.resolve(import.meta.dir, "../../../.github/TEAM_MEMBERS")
const team = [
  ...(await Bun.file(teamPath)
    .text()
    .then((x) => x.split(/\r?\n/).map((x) => x.trim()))
    .then((x) => x.filter((x) => x && !x.startsWith("#")))),
  ...bot,
]

export const Script = {
  get channel() {
    return CHANNEL
  },
  get version() {
    return VERSION
  },
  get preview() {
    return IS_PREVIEW
  },
  get release(): boolean {
    return !!env.AUTOPILOT_RELEASE
  },
  get team() {
    return team
  },
}
console.log(`autopilot script`, JSON.stringify(Script, null, 2))
