// Hand-crafted uniform-width AutoPilot wordmark. Every glyph occupies an equal
// 6-column cell (5 ink columns + 1 gap), so ink extents are identical for all
// nine letters and the mark reads as compact and even on every side (6 rows x
// 54 cols, matching the opencode terminal wordmark's proportions). The P
// descender continues the left stem of the bowl straight down, aligned with it.
// Left half is the dim "AUTO" cell, right half is the bright "PILOT" cell.

export const logo = {
  left: [
    " ███  █   █ █████ █████ ",
    "█   █ █   █   █   █   █ ",
    "█████ █   █   █   █   █ ",
    "█   █ █   █   █   █   █ ",
    "█   █ █████   █   █████ ",
    "                        ",
  ],
  right: [
    "█████ █████ █     █████ █████ ",
    "█   █   █   █     █   █   █   ",
    "█   █   █   █     █   █   █   ",
    "█   █   █   █     █   █   █   ",
    "█████ █████ █████ █████   █   ",
    "█                             ",
  ],
}

export const go = {
  left: ["    ", "█▀▀▀", "█_^█", "▀▀▀▀"],
  right: ["    ", "█▀▀█", "█__█", "▀▀▀▀"],
}
export const marks = "_^~,"
