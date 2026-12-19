import { presets } from '../data/presets.js'

// What the landing shader draws. A target is SHAPES rounded bars, filled with particles.
// Each shape is [ax, ay, bx, by, halfThickness, cornerRadius, alpha],
// in CSS pixels of the viewport.

export const SHAPES = 16

/** The hero gradient: large soft blobs spread over the screen. */
function field(vw, vh) {
  const size = Math.min(vw, vh)
  return Array.from({ length: SHAPES }, (_, i) => {
    const x = (((i * 0.618) % 1) * 1.1 - 0.05) * vw
    const y = ((i + 0.5) / SHAPES) * vh
    const r = size * (0.06 + 0.05 * (i % 3))
    return [x - r, y, x + r, y, r, r, i % 4 === 3 ? 0.4 : 1]
  })
}

const shape = (ax, ay, bx, by, half, radius, alpha = 1) => [ax, ay, bx, by, half, radius, alpha]

/** A DOM rect as a block: a tall one grows upwards, a wide one to the right. */
function block({ left, top, width, height }) {
  const x = left + width / 2
  const y = top + height / 2
  return height > width
    ? shape(x, top + height, x, top, width / 2, 8)
    : shape(left, y, left + width, y, height / 2, 8)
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
    return shape(x, bottom, x, cellTop, step * 0.24, 4, inside ? 1 : 0.35)
  })
  const [x0, x1, y0, y1] = [left + (row.length / 2) * step, left + width, top + 8, top + height - 2]
  const edgeOf = (ax, ay, bx, by) => shape(ax, ay, bx, by, 1.5, 1.5)
  return fill([...cells, edgeOf(x0, y0, x1, y0), edgeOf(x0, y1, x1, y1), edgeOf(x0, y0, x0, y1), edgeOf(x1, y0, x1, y1)])
}

/** The running sum of an array, with the best stretch thicker and brighter. */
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
    return shape(x(i), y(sums[i]), x(i + 1), y(sum), best ? 4 : 1.5, 4, best ? 1 : 0.5)
  })
  return fill([...line, shape(x(0), y(0), x(sums.length - 1), y(0), 1, 1, 0.3)])
}

/** Round nodes joined by edges; node positions are fractions of the stage. */
const linked = (nodes, edges) => ({ rects: [{ left, top, width, height }] }) => {
  const radius = Math.min(16, width / 20)
  const points = nodes.map(([x, y]) => [left + x * width, top + y * height])
  return fill([
    ...points.map(([x, y]) => shape(x - radius, y, x + radius, y, radius, radius)),
    ...edges.map(([a, b]) => shape(...points[a], ...points[b], 1.5, 1.5, 0.7)),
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
  bars: ({ rects }) => fill(rects.map((rect) => block(rect))),
  search: searchWindow,
  sum: runningSum,
  graph,
  tree,
}

/**
 * @param {keyof TARGETS} kind
 * @param {{vw: number, vh: number, rects: {left: number, top: number, width: number, height: number}[]}} view
 *        `rects` are the section's `data-block` elements
 * @returns {number[][]} SHAPES shapes
 */
export function target(kind, view) {
  return TARGETS[kind](view)
}

/** A repeatable random number from 0 to 1 for particle i, so particles do not jitter between frames. */
const hash = (i, k) => {
  const x = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453
  return x - Math.floor(x)
}

/**
 * Spreads `count` particles over the shapes: [x, y, ...paint] for each, where `paint` is whatever follows
 * the shape's radius (here its alpha). Particle i is the same particle
 * in every target, which is what makes it travel from one to the next.
 *
 * @param {number[][]} shapes
 * @param {number} count
 * @param {boolean} [cloud] a loose cloud around each shape instead of its outline and fill
 * @param {number} [seed] gives another pattern of particles
 */
export function particles(shapes, count, cloud = false, seed = 0) {
  // Bigger shapes get more particles. A shape repeated to fill the slots shares one portion.
  const keys = shapes.map(String)
  const weights = shapes.map(([ax, ay, bx, by, half], i) => {
    const length = Math.hypot(bx - ax, by - ay)
    return ((length + 2 * half) * 2 + length * half * 0.08) / keys.filter((key) => key === keys[i]).length
  })
  const total = weights.reduce((sum, w) => sum + w, 0)
  const stride = shapes[0].length - 4
  const out = new Float32Array(count * stride)
  for (let i = 0; i < count; i++) {
    let rest = ((i + 0.5) / count) * total
    let s = 0
    while (s < shapes.length - 1 && rest > weights[s]) rest -= weights[s++]
    const [ax, ay, bx, by, half, radius, ...paint] = shapes[s]
    const length = Math.hypot(bx - ax, by - ay)
    const [u, v, onEdge] = [hash(i + seed, 1), hash(i + seed, 2), hash(i + seed, 3) < 0.6]
    let along
    let across
    if (cloud || (radius >= half && length <= 2 * half + 0.5)) {
      // Round: a node, or a blob of the hero cloud.
      const r = half * (cloud ? 2.5 * v : onEdge ? 1 : Math.sqrt(v))
      along = r * Math.cos(2 * Math.PI * u)
      across = r * Math.sin(2 * Math.PI * u)
    } else if (onEdge) {
      // Walk the outline: top, bottom, then the two ends.
      let d = u * (2 * length + 4 * half)
      if (d < 2 * length) {
        along = (d % length) - length / 2
        across = d < length ? -half : half
      } else {
        d -= 2 * length
        along = d < 2 * half ? -length / 2 : length / 2
        across = (d % (2 * half)) - half
      }
    } else {
      along = (u - 0.5) * length
      across = (v - 0.5) * 2 * half
    }
    const [dx, dy] = length > 0 ? [(bx - ax) / length, (by - ay) / length] : [1, 0]
    out[i * stride] = (ax + bx) / 2 + along * dx - across * dy
    out[i * stride + 1] = (ay + by) / 2 + along * dy + across * dx
    out.set(paint, i * stride + 2)
  }
  return out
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
