export const MODE_ICONS: Record<string, string> = {
  ask: "○",
  plan: "◈",
  build: "⚙",
  debug: "⚔",
  multitask: "✦",
}

export const DEFAULT_MODE_ICON = "▣"

export function getModeIcon(mode: string): string {
  return MODE_ICONS[mode.toLowerCase()] || DEFAULT_MODE_ICON
}
