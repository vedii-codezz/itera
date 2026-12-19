// What the landing shader draws. A target is SHAPES rounded bars, so any two can be interpolated.
// Each shape is [ax, ay, bx, by, halfThickness, cornerRadius, tone (0 mint, 1 flashlight), alpha],
// in CSS pixels of the viewport.

export const SHAPES = 16

/** The hero gradient: large soft blobs spread over the screen. */
function field(vw, vh) {
  const size = Math.min(vw, vh)
  return Array.from({ length: SHAPES }, (_, i) => {
    const x = (((i * 0.618) % 1) * 1.1 - 0.05) * vw
    const y = ((i + 0.5) / SHAPES) * vh
    const r = size * (0.06 + 0.05 * (i % 3))
    return [x - r, y, x + r, y, r, r, i % 2, i % 4 === 3 ? 0.4 : 1]
  })
}

const shape = (ax, ay, bx, by, half, radius, tone = 0, alpha = 1) => [ax, ay, bx, by, half, radius, tone, alpha]

/** A DOM rect as a block: a tall one grows upwards, a wide one to the right. */
function block({ left, top, width, height }, tone) {
  const x = left + width / 2
  const y = top + height / 2
  return height > width
    ? shape(x, top + height, x, top, width / 2, 8, tone)
    : shape(left, y, left + width, y, height / 2, 8, tone)
}

// Spare shapes repeat earlier ones, so all of them condense into what is visible.
const fill = (list) => Array.from({ length: SHAPES }, (_, i) => list[i % list.length])

const TARGETS = {
  field: ({ vw, vh }) => field(vw, vh),
  bars: ({ rects }) => fill(rects.map((rect, i) => block(rect, i % 2))),
}

/**
 * @param {keyof TARGETS} kind
 * @param {{vw: number, vh: number, rects: {left: number, top: number, width: number, height: number}[]}} view
 *        `rects` are the section's `data-block` elements
 * @returns {{shapes: Float32Array, soft: number}} `soft` is the edge blur in pixels.
 */
export function target(kind, view) {
  const shapes = TARGETS[kind](view)
  return { shapes: Float32Array.from(shapes.flat()), soft: kind === 'field' ? Math.min(view.vw, view.vh) * 0.2 : 1 }
}

/**
 * Which two adjacent sections the screen is between, and how far.
 *
 * @param {number[]} centers vertical centre of each section, top to bottom, in viewport pixels
 * @param {number} anchor the middle of the screen
 * @returns {{from: number, to: number, morph: number}} morph is 0 to 1
 */
export function morphAt(centers, anchor) {
  const last = centers.length - 1
  let from = 0
  while (from < last && centers[from + 1] <= anchor) from++
  const to = Math.min(from + 1, last)
  const t = to === from ? 0 : Math.min(Math.max((anchor - centers[from]) / (centers[to] - centers[from]), 0), 1)
  // Holds each shape for a while around its own section.
  const x = Math.min(Math.max((t - 0.15) / 0.7, 0), 1)
  return { from, to, morph: x * x * (3 - 2 * x) }
}
