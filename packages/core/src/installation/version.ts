declare global {
  const AUTOPILOT_VERSION: string
  const AUTOPILOT_CHANNEL: string
}

export const InstallationVersion = typeof AUTOPILOT_VERSION === "string" ? AUTOPILOT_VERSION : "local"
export const InstallationChannel = typeof AUTOPILOT_CHANNEL === "string" ? AUTOPILOT_CHANNEL : "local"
export const InstallationLocal = InstallationChannel === "local"
