// Pure: what the /home particles draw. A scene is a list of items; each item keeps its id from picture to
// picture, so its particles travel with it. A shape is [ax, ay, bx, by, halfThickness, cornerRadius, colour].
// The canvas fills shapes with particles; StageDiagram draws the same shapes as a still SVG.
import { binarySearch } from '../engine/algorithms/binarySearch.js'
import { buildRun } from '../engine/buildRun.js'
import { VALUES } from './heroDemos.js'

const column = (x, bottom, top, half, color) => [
  [x, bottom, x, top, half, 0, color],
  [x - half, top, x + half, top, 1, 1, color], // the bright top edge
]
const node = (x, y, r, color) => [x - r, y, x + r, y, r, r, color]
const line = (a, b, color, half = 1) => [a.x, a.y, b.x, b.y, half, half, color]
const lerp = (a, b, t) => a + (b - a) * t

/** Where slot i of n bars stands. The label sits under it. */
export function barPoint(i, n, { x, y, width, height }) {
  return { x: x + ((i + 0.5) * width) / n, y: y + height }
}

/**
 * The hero's bars. `items` are {id, value, role} in slot order.
 *
 * @param {{x: number, y: number, width: number, height: number}} box the floor of the chart is its bottom
 */
export function barScene(items, box) {
  const top = Math.max(...items.map((item) => item.value))
  return items.map(({ id, value, role }, i) => {
    const { x, y } = barPoint(i, items.length, box)
    return { id, x, y, shapes: column(x, y, y - (value / top) * box.height, (box.width / items.length) * 0.34, role) }
  })
}

/** Where each value of a binary search tree stands: across by its order, down by its depth. */
export function treePoints({ root, nodes, order, depth }, { x, y, width, height }) {
  const byValue = new Map(nodes.map((n) => [n.value, n]))
  const points = new Map()
  const place = (value, level, parent) => {
    if (value === null || !byValue.has(value)) return
    points.set(value, {
      x: x + ((order.indexOf(value) + 0.5) * width) / order.length,
      y: y + 24 + (level * (height - 48)) / Math.max(depth - 1, 1),
      parent,
    })
    place(byValue.get(value).left, level + 1, value)
    place(byValue.get(value).right, level + 1, value)
  }
  place(root, 0, null)
  return points
}

/** The tree demo's nodes. `items` are {id, value, role}; an item's edge to its parent travels with it. */
export function treeScene(items, data, box) {
  const points = treePoints(data, box)
  const radius = Math.min(20, box.width / 20)
  return items.map(({ id, value, role }) => {
    const point = points.get(value)
    if (!point) return { id, x: -100, y: -100, shapes: [node(-100, -100, 1, role)] } // not in the tree yet
    const edge = point.parent === null ? [] : [line(points.get(point.parent), point, role === 'champagne' ? role : 'dim')]
    return { id, x: point.x, y: point.y, shapes: [node(point.x, point.y, radius, role), ...edge] }
  })
}

// The walkthrough below the hero. Each scene is a function of how far its section has been scrolled.

/** The bars arrange themselves by height, from shuffled to sorted. */
function sorting(progress, box) {
  const sorted = [...VALUES].sort((a, b) => a - b)
  return VALUES.map((value, i) => {
    const { x, y } = barPoint(lerp(i, sorted.indexOf(value), progress), VALUES.length, box)
    const at = y - (value / sorted.at(-1)) * box.height
    return { id: i, shapes: column(x, y, at, (box.width / VALUES.length) * 0.34, 'mint') }
  })
}

const SORTED = [...VALUES].sort((a, b) => a - b)
let searchRun = null

/** Binary Search for 40: the half it throws away goes dim. */
function searching(progress, box) {
  searchRun ??= buildRun(binarySearch(SORTED, 40)).snapshots
  const step = searchRun[Math.min(Math.floor(progress * searchRun.length), searchRun.length - 1)]
  const range = step.highlights.find((h) => h.role === 'range')?.range ?? [0, SORTED.length - 1]
  const mid = step.highlights.find((h) => h.label === 'mid')?.indices[0]
  const items = SORTED.map((value, i) => ({
    id: i,
    value,
    role: i === mid ? 'champagne' : i < range[0] || i > range[1] ? 'dim' : 'mint',
  }))
  return barScene(items, box)
}

/** A window of three moving along a row of cells. */
function arrays(progress, { x, y, width, height }) {
  const n = 10
  const size = width / n
  const middle = y + height / 2
  const square = (left, top, w, h, color, half) => {
    const corners = [[left, top], [left + w, top], [left + w, top + h], [left, top + h]].map(([cx, cy]) => ({ x: cx, y: cy }))
    return corners.map((corner, i) => line(corner, corners[(i + 1) % 4], color, half))
  }
  const cells = Array.from({ length: n }, (_, i) => ({
    id: i,
    shapes: square(x + i * size + 4, middle - size / 2 + 4, size - 8, size - 8, 'mint', 1),
  }))
  const at = x + progress * (n - 3) * size
  return [...cells, { id: n, shapes: square(at, middle - size / 2 - 6, size * 3, size + 12, 'champagne', 2) }]
}

const NODES = [[0.08, 0.5], [0.3, 0.15], [0.32, 0.85], [0.52, 0.45], [0.72, 0.12], [0.74, 0.85], [0.92, 0.48]]
const EDGES = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [3, 5], [4, 6], [5, 6], [3, 4]]
// Breadth first from the left: which edge reaches each node after the first.
const TREE_EDGES = [[0, 1], [0, 2], [1, 3], [1, 4], [3, 5], [4, 6]]

const at = ([u, v], { x, y, width, height }) => ({ x: x + u * width, y: y + 20 + v * (height - 40) })

/** Edges light up as the traversal reaches the nodes. */
function graphs(progress, box) {
  const seen = 1 + Math.round(progress * TREE_EDGES.length)
  const points = NODES.map((p) => at(p, box))
  const lit = new Set(TREE_EDGES.slice(0, seen - 1).map(String))
  return [
    ...points.map(({ x, y }, i) => ({ id: i, shapes: [node(x, y, 14, i === seen - 1 ? 'champagne' : i < seen ? 'mint' : 'dim')] })),
    ...EDGES.map(([a, b], i) => ({ id: NODES.length + i, shapes: [line(points[a], points[b], lit.has(String([a, b])) ? 'mint' : 'dim')] })),
  ]
}

const ROW = NODES.map((_, i) => [(i + 0.5) / NODES.length, 0.5])
const HIERARCHY = [[0.5, 0.05], [0.27, 0.5], [0.73, 0.5], [0.14, 0.95], [0.4, 0.95], [0.6, 0.95], [0.86, 0.95]]

/** A row of nodes rearranges into a hierarchy. */
function trees(progress, box) {
  const points = ROW.map((from, i) => at([lerp(from[0], HIERARCHY[i][0], progress), lerp(from[1], HIERARCHY[i][1], progress)], box))
  return [
    ...points.map(({ x, y }, i) => ({ id: i, shapes: [node(x, y, 14, 'mint')] })),
    ...points.slice(1).map((point, i) => ({
      id: NODES.length + i,
      shapes: [line(points[Math.floor(i / 2)], point, progress > 0.5 ? 'mint' : 'dim')],
    })),
  ]
}

export const SECTION_SCENES = { sorting, searching, arrays, graphs, trees }
