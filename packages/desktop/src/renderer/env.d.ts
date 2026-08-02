import type { ElectronAPI } from "../preload/types"

declare global {
  interface Window {
    api: ElectronAPI
    __AUTOPILOT__?: {
      deepLinks?: string[]
    }
  }
}
