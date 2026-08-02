interface ImportMetaEnv {
  readonly AUTOPILOT_CHANNEL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module "virtual:autopilot-server" {
  export namespace Server {
    export const listen: typeof import("../../../autopilot/dist/types/src/node").Server.listen
    export type Listener = import("../../../autopilot/dist/types/src/node").Server.Listener
  }
  export namespace Config {
    export const get: typeof import("../../../autopilot/dist/types/src/node").Config.get
    export type Info = import("../../../autopilot/dist/types/src/node").Config.Info
  }
  export const bootstrap: typeof import("../../../autopilot/dist/types/src/node").bootstrap
}
