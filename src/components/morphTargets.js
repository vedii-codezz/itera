import { presets } from '../data/presets.js'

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

const values = (id) => presets.find((p) => p.id === id).values

/** Twelve sorted cells, with a frame around the half that a binary search keeps. */
function searchWindow({ rects: [{ left, top, width, height }] }) {
  const row = values('sorted')
  const step = width / row.length
  const bottom = top + height - 12
  const cells = row.map((value, i) => {
    const x = left + (i + 0.5) * step
    const inside = i >= row.length / 2
    const cellTop = bottom - (value / Math.max(...row)) * (height - 36)
    return shape(x, bottom, x, cellTop, step * 0.32, 4, inside ? 1 : 0, inside ? 1 : 0.35)
  })
  const [x0, x1, y0, y1] = [left + (row.length / 2) * step, left + width, top + 8, top + height - 2]
  const edgeOf = (ax, ay, bx, by) => shape(ax, ay, bx, by, 1.5, 1.5, 1)
  return fill([...cells, edgeOf(x0, y0, x1, y0), edgeOf(x0, y1, x1, y1), edgeOf(x0, y0, x0, y1), edgeOf(x1, y0, x1, y1)])
}

/** The running sum of an array, with the best stretch in the second color. */
function runningSum({ rects: [{ left, top, width, height }] }) {
  const sums = values('mixed-signs').reduce((list, value) => [...list, list.at(-1) + value], [0])
  const [low, high] = [Math.min(...sums), Math.max(...sums)]
  const x = (i) => left + 8 + (i / (sums.length - 1)) * (width - 16)
  const y = (sum) => top + 8 + ((high - sum) / (high - low)) * (height - 16)
  // The largest rise from an earlier point to a later one.
  let [start, end, lowest] = [0, 0, 0]
  sums.forEach((sum, i) => {
    if (sum < sums[lowest]) lowest = i
    if (sum - sums[lowest] > sums[end] - sums[start]) [start, end] = [lowest, i]
  })
  const line = sums.slice(1).map((sum, i) => {
    const best = i >= start && i < end
    return shape(x(i), y(sums[i]), x(i + 1), y(sum), best ? 4 : 2, 4, best ? 1 : 0)
  })
  return fill([...line, shape(x(0), y(0), x(sums.length - 1), y(0), 1, 1, 0, 0.3)])
}

/** Round nodes joined by edges; node positions are fractions of the stage. */
const linked = (nodes, edges) => ({ rects: [{ left, top, width, height }] }) => {
  const radius = Math.min(16, width / 20)
  const points = nodes.map(([x, y]) => [left + x * width, top + y * height])
  return fill([
    ...points.map(([x, y], i) => shape(x - radius, y, x + radius, y, radius, radius, i % 2)),
    ...edges.map(([a, b]) => shape(...points[a], ...points[b], 1.5, 1.5, 0, 0.7)),
  ])
}

const graph = linked(
  [[0.08, 0.5], [0.3, 0.15], [0.32, 0.85], [0.52, 0.45], [0.72, 0.12], [0.74, 0.8], [0.92, 0.48]],
  [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [3, 5], [4, 6], [5, 6], [3, 4]],
)
const tree = linked(
  [[0.5, 0.12], [0.27, 0.5], [0.73, 0.5], [0.14, 0.88], [0.4, 0.88], [0.6, 0.88], [0.86, 0.88]],
  [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]],
)

const TARGETS = {
  field: ({ vw, vh }) => field(vw, vh),
  bars: ({ rects }) => fill(rects.map((rect, i) => block(rect, i % 2))),
  search: searchWindow,
  sum: runningSum,
  graph,
  tree,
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
