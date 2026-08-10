#!/usr/bin/env bun

// Terminal bitmap generator for the AutoPilot wordmark.
//
// Rasterizes the frozen typography geometry (specs/wordmark-typography.md
// Sections 3-4, Candidate D) onto a 6-row x 54-column terminal grid using
// nearest-cell sampling with half-block band edges. The row count is chosen so
// the rendered mark matches the compact proportions of the opencode terminal
// wordmark (4 rows x 38 cols, cell ratio 9.5:1): 54 cols / 6 rows = 9:1.
//
// Left half of the grid is the dim "AUTO" cell, right half is the bright
// "PILOT" cell. Output is written to packages/tui/src/logo.ts in the literal
// half-block encoding consumed by the CLI splash and TUI home renderers.

import path from "node:path"
import { readFileSync, writeFileSync } from "node:fs"

type Rect = readonly [x0: number, y0: number, x1: number, y1: number]

const A: Rect[] = [
  [3, 6, 27, 12],
  [3, 12, 9, 36],
  [21, 12, 27, 36],
  [3, 22, 27, 28],
]
const U: Rect[] = [
  [3, 16, 9, 36],
  [17, 16, 23, 36],
  [3, 30, 23, 36],
]
const T: Rect[] = [
  [9, 6, 15, 36],
  [3, 16, 21, 22],
]
const O: Rect[] = [
  [3, 16, 23, 22],
  [3, 22, 9, 30],
  [17, 22, 23, 30],
  [3, 30, 23, 36],
]
const P: Rect[] = [
  [3, 6, 9, 44],
  [3, 6, 27, 12],
  [21, 12, 27, 30],
  [3, 30, 27, 36],
]
const I: Rect[] = [
  [3, 8, 9, 14],
  [3, 16, 9, 36],
]
const L: Rect[] = [[3, 6, 9, 36]]

const WORD = [
  { g: A, adv: 30, gap: 6 },
  { g: U, adv: 26, gap: 6 },
  { g: T, adv: 24, gap: 6 },
  { g: O, adv: 26, gap: 6 },
  { g: P, adv: 30, gap: 6 },
  { g: I, adv: 12, gap: 8 },
  { g: L, adv: 12, gap: 6 },
  { g: O, adv: 26, gap: 6 },
  { g: T, adv: 24 },
] as const

const ROWS = 6
const COLS = 54

// Padded canvas x2-257, y5-44 (Section 9.1), matching script/wordmark.ts.
const CX0 = 2
const CX1 = 257
const CY0 = 5
const CY1 = 44
const W = CX1 - CX0
const H = CY1 - CY0

// Case boundary: the o|P seam. o ink ends at x=124, P ink starts at x=133;
// split the grid in the whitespace between them.
const SPLIT_U = 128

function placeWord(): readonly Rect[] {
  const out: Rect[] = []
  let x = 0
  for (const { g, adv, gap } of WORD) {
    for (const [rx, ry0, rx1, ry1] of g) {
      out.push([x + rx, ry0, x + rx1, ry1])
    }
    x += adv + (gap ?? 0)
  }
  return out
}

const rects = placeWord()

function covered(x: number, y: number): boolean {
  for (const [a, b, c, d] of rects) {
    if (x >= a && x < c && y >= b && y < d) return true
  }
  return false
}

function render(): string[] {
  const sx = W / COLS
  const sy = H / (ROWS * 2)
  const rows: string[] = []
  for (let r = 0; r < ROWS; r++) {
    let line = ""
    for (let c = 0; c < COLS; c++) {
      const top = covered(CX0 + c * sx + sx / 2, CY0 + r * 2 * sy + sy / 2)
      const bot = covered(CX0 + c * sx + sx / 2, CY0 + (r * 2 + 1) * sy + sy / 2)
      if (top && bot) line += "█"
      else if (top) line += "▀"
      else if (bot) line += "▄"
      else line += " "
    }
    rows.push(line)
  }
  return rows
}

function split(rows: string[]): { left: string[]; right: string[] } {
  const splitCol = Math.min(COLS, Math.floor(((SPLIT_U - CX0) / W) * COLS))
  const left = rows.map((r) => r.slice(0, splitCol))
  const right = rows.map((r) => r.slice(splitCol).trimEnd())
  return { left, right }
}

function main(): void {
  const { left, right } = split(render())

  const header = `// Compact AutoPilot wordmark rasterized from the frozen typography spec
// (Sections 3-4) per Section 9.2: ${ROWS}-row grid, ${COLS}-column lineage, nearest-cell
// sampling with half-block band edges. ${ROWS} rows at ${COLS} cols (${COLS}:${ROWS}) matches
// the opencode terminal wordmark's compact proportions. Left half is the dim
// "AUTO" cell, right half is the bright "PILOT" cell.

export const logo = {
  left: [
`

  const body =
    header +
    left.map((line) => `    ${JSON.stringify(line)},`).join("\n") +
    `
  ],
  right: [
`
      .replace("    ]\n  ],", "  ],\n  right: [")
      .replace("  left: [\n\n", "  left: [\n")

  // Build the file by hand to avoid fragile template splicing.
  const leftBlock = left.map((line) => `    ${JSON.stringify(line)},`).join("\n")
  const rightBlock = right.map((line) => `    ${JSON.stringify(line)},`).join("\n")

  const go = readFileSync(new URL("../packages/tui/src/logo.ts", import.meta.url), "utf8")
  const goMatch = go.match(/export const go = \{[\s\S]*?\n\}\n*/)
  const marksMatch = go.match(/export const marks = .*\n/)
  if (!goMatch || !marksMatch) {
    throw new Error("could not extract go/marks block from existing logo.ts")
  }

  const out = `${header}${leftBlock}
  ],
  right: [
${rightBlock}
  ],
}

${goMatch[0].trimEnd()}
${marksMatch[0]}`

  const target = path.resolve(import.meta.dir, "..", "packages", "tui", "src", "logo.ts")
  writeFileSync(target, out)
  console.log(`wrote ${target} (${ROWS} rows x ${COLS} cols; left ${left[0].length} + right ${right[0].length})`)
}

main()
