#!/usr/bin/env bun

import zlib from "node:zlib"
import path from "node:path"
import { mkdirSync, writeFileSync } from "node:fs"

// ---------------------------------------------------------------------------
// Frozen geometry. Derived verbatim from specs/wordmark-typography.md
// Sections 3-4 (Candidate D). This file renders the approved, hand-authored
// geometry; it does not design anything. Rectangles are half-open
// [x0, x1) x [y0, y1) in integer u. Y increases downward (SVG convention).
// ---------------------------------------------------------------------------

type Rect = readonly [x0: number, y0: number, x1: number, y1: number]
type Glyph = { readonly name: string; readonly advance: number; readonly rects: readonly Rect[] }

const A: Glyph = {
  name: "A",
  advance: 30,
  rects: [
    [3, 6, 27, 12],
    [3, 12, 9, 36],
    [21, 12, 27, 36],
    [3, 22, 27, 28],
  ],
}

const U: Glyph = {
  name: "u",
  advance: 26,
  rects: [
    [3, 16, 9, 36],
    [17, 16, 23, 36],
    [3, 30, 23, 36],
  ],
}

const T: Glyph = {
  name: "t",
  advance: 24,
  rects: [
    [9, 6, 15, 36],
    [3, 16, 21, 22],
  ],
}

const O: Glyph = {
  name: "o",
  advance: 26,
  rects: [
    [3, 16, 23, 22],
    [3, 22, 9, 30],
    [17, 22, 23, 30],
    [3, 30, 23, 36],
  ],
}

const P: Glyph = {
  name: "P",
  advance: 30,
  rects: [
    [3, 6, 9, 44],
    [3, 6, 27, 12],
    [21, 12, 27, 30],
    [3, 30, 27, 36],
  ],
}

const I: Glyph = {
  name: "i",
  advance: 12,
  rects: [
    [3, 8, 9, 14],
    [3, 16, 9, 36],
  ],
}

const L: Glyph = {
  name: "l",
  advance: 12,
  rects: [[3, 6, 9, 36]],
}

// AutoPilot, canonical form. Inter-cell gaps: 6 u base, 8 u for the "il" pair.
const WORD = [
  { glyph: A, gap: 6 },
  { glyph: U, gap: 6 },
  { glyph: T, gap: 6 },
  { glyph: O, gap: 6 },
  { glyph: P, gap: 6 },
  { glyph: I, gap: 8 },
  { glyph: L, gap: 6 },
  { glyph: O, gap: 6 },
  { glyph: T },
] as const

// Ink bounding box of the whole word: x3-256, y6-43 (254 x 38 u).
// Half-open bounds: x up to 257, y up to 44.
const INK = { x0: 3, y0: 6, x1: 257, y1: 44 }

function placeWord(): readonly Rect[] {
  const out: Rect[] = []
  let x = 0
  for (const { glyph, gap } of WORD) {
    for (const [rx, ry0, rx1, ry1] of glyph.rects) {
      out.push([x + rx, ry0, x + rx1, ry1])
    }
    x += glyph.advance + (gap ?? 0)
  }
  return out
}

// Decompose a set of rects into a non-overlapping set of maximal vertical
// bars. One bar per contiguous run of a column that is covered by any rect.
// Emits each bar as [x, y0, y1] so the union is covered exactly once.
function decomposeBars(rects: readonly Rect[]): readonly (readonly [x: number, y0: number, y1: number])[] {
  const xMin = Math.min(...rects.map((r) => r[0]))
  const xMax = Math.max(...rects.map((r) => r[2]))
  const bars: (readonly [number, number, number])[] = []
  for (let x = xMin; x < xMax; x++) {
    const runs = rects
      .filter((r) => r[0] <= x && x < r[2])
      .map((r) => [r[1], r[3]] as const)
      .sort((a, b) => a[0] - b[0])
    let y0 = -1
    let y1 = -1
    for (const [a, b] of runs) {
      if (a > y1) {
        if (y1 >= 0) bars.push([x, y0, y1])
        y0 = a
        y1 = b
      } else {
        y1 = Math.max(y1, b)
      }
    }
    if (y1 >= 0) bars.push([x, y0, y1])
  }
  return bars
}

// ---------------------------------------------------------------------------
// SVG output. One single even-odd path covering the padded ink bbox.
// Uniform 1 u padding around INK (Section 9.1): canvas x2-257, y5-44.
// ---------------------------------------------------------------------------

const CANVAS = { x0: 2, y0: 5, x1: 257, y1: 44 }

function svgPathData(): string {
  const bars = decomposeBars(placeWord())
  return bars
    .map(([x, y0, y1]) => `M${x - CANVAS.x0},${y0 - CANVAS.y0} h1 v${y1 - y0} h-1 Z`)
    .join(" ")
}

function svgString(fill: string): string {
  const w = CANVAS.x1 - CANVAS.x0
  const h = CANVAS.y1 - CANVAS.y0
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" xmlns="http://www.w3.org/2000/svg">\n<path fill-rule="evenodd" clip-rule="evenodd" d="${svgPathData()}" fill="${fill}"/>\n</svg>\n`
}

// ---------------------------------------------------------------------------
// Rasterizer. Nearest-cell sampling of the frozen geometry onto a pixel grid.
// Padded canvas x2-257, y5-44 scaled by `scale` (canvas units per pixel).
// ---------------------------------------------------------------------------

function raster(width: number, height: number, scale: number): Uint8Array {
  const rects = placeWord()
  const px = new Uint8Array(width * height)
  const cov = new Float32Array(width * height)
  for (const [rx, ry0, rx1, ry1] of rects) {
    const px0 = Math.max(0, Math.floor((rx - CANVAS.x0) * scale))
    const px1 = Math.min(width, Math.ceil((rx1 - CANVAS.x0) * scale))
    const py0 = Math.max(0, Math.floor((ry0 - CANVAS.y0) * scale))
    const py1 = Math.min(height, Math.ceil((ry1 - CANVAS.y0) * scale))
    for (let y = py0; y < py1; y++) {
      for (let x = px0; x < px1; x++) {
        const i = y * width + x
        cov[i] += 1
      }
    }
  }
  for (let i = 0; i < px.length; i++) {
    px[i] = cov[i] > 0 ? 0 : 255
  }
  return px
}

// ---------------------------------------------------------------------------
// Minimal PNG encoder (8-bit RGBA, no interlace). No external dependencies.
// ---------------------------------------------------------------------------

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c >>> 0
  }
  return table
})()

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length)
  new DataView(out.buffer).setUint32(0, data.length)
  out.set(Buffer.from(type, "ascii"), 4)
  out.set(data, 8)
  new DataView(out.buffer).setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)))
  return out
}

function encodePng(width: number, height: number, px: Uint8Array): Uint8Array {
  const stride = width * 4
  const raw = new Uint8Array(height * (stride + 1))
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0
    for (let x = 0; x < width; x++) {
      const v = px[y * width + x]
      const o = y * (stride + 1) + 1 + x * 4
      raw[o] = v
      raw[o + 1] = v
      raw[o + 2] = v
      raw[o + 3] = 255
    }
  }
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = new Uint8Array(13)
  const dv = new DataView(ihdr.buffer)
  dv.setUint32(0, width)
  dv.setUint32(4, height)
  ihdr[8] = 8
  ihdr[9] = 6
  const idat = zlib.deflateSync(raw)
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", new Uint8Array(0))])
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

function validate(): void {
  const rects = placeWord()
  const x0 = Math.min(...rects.map((r) => r[0]))
  const x1 = Math.max(...rects.map((r) => r[2]))
  const y0 = Math.min(...rects.map((r) => r[1]))
  const y1 = Math.max(...rects.map((r) => r[3]))
  if (x0 !== INK.x0 || y0 !== INK.y0 || x1 - x0 !== INK.x1 - INK.x0 || y1 - y0 !== INK.y1 - INK.y0) {
    throw new Error(`ink bbox mismatch: got ${x0},${y0}-${x1},${y1}`)
  }
  const setWidth = WORD.reduce((acc, { glyph, gap }) => acc + glyph.advance + (gap ?? 0), 0)
  if (setWidth !== 260) throw new Error(`set width ${setWidth} != 260`)
  const area = rects.reduce((acc, [a, b, c, d]) => acc + (c - a) * (d - b), 0)
  const canvasArea = (x1 - x0) * (y1 - y0)
  const ratio = Math.round((area / canvasArea) * 100) / 100
  console.log(
    `validated: bbox ${x1 - x0}x${y1 - y0} aspect ${((x1 - x0) / (y1 - y0)).toFixed(2)}:1 ink-ratio ${ratio}`,
  )
  // Band check: every horizontal bar (wider than tall) must sit on a band.
  const bands = [6, 12, 16, 22, 28, 30, 36, 44]
  for (const [a, b, c, d] of rects) {
    if (c - a > d - b && !bands.includes(b) && !bands.includes(d)) {
      throw new Error(`bar y ${b}-${d} off band`)
    }
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main(): void {
  validate()

  const outDir = path.resolve(import.meta.dir, "..", "artifacts", "wordmark")
  mkdirSync(outDir, { recursive: true })

  writeFileSync(path.join(outDir, "autopilot-wordmark.svg"), svgString("#000000"))
  writeFileSync(path.join(outDir, "autopilot-wordmark-dark.svg"), svgString("#FFFFFF"))

  const capHeights = [16, 24, 32, 48, 64]
  for (const cap of capHeights) {
    for (const mult of [1, 2, 3]) {
      const scale = (cap * mult) / 30
      const w = Math.round((CANVAS.x1 - CANVAS.x0) * scale)
      const h = Math.round((CANVAS.y1 - CANVAS.y0) * scale)
      const px = raster(w, h, scale)
      const name = `${cap}px@${mult}x.png`
      writeFileSync(path.join(outDir, name), encodePng(w, h, px))
      console.log(`wrote ${name} (${w}x${h})`)
    }
  }

  writeFileSync(path.join(outDir, "path-data.txt"), svgPathData())
  console.log(`wrote autopilot-wordmark.svg`)
}

main()
