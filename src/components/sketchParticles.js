// Pure: turns a sketch keyframe into particles. Each slot has its own fixed share, so a particle never
// moves from one slot to another, however the shapes change size.
import { particles } from './morphTargets.js'


/** One item as a shape for the particle generator, in pixels. `scale` is pixels per stage unit. */
export function toShape(item, strong, scale) {
  const px = (v) => v * scale
  const extra = strong ? px(0.5) : 0
  if (item.type === 'node') {
    const r = px(item.r) + extra
    return [px(item.x) - r, px(item.y), px(item.x) + r, px(item.y), r, r]
  }
  if (item.type === 'box' || item.type === 'area') {
    const half = px(item.w / 2) + extra
    return [px(item.x), px(item.y + item.h / 2), px(item.x), px(item.y - item.h / 2), half, 2]
  }
  const half = Math.max(px(0.3), 1) * (strong ? 2 : 1)
  return [...item.from.map(px), ...item.to.map(px), half, half]
}

// An area is filled with thin level lines, so the generator's outlines cover its inside.
function toShapes(item, strong, scale) {
  if (item.type !== 'area') return [toShape(item, strong, scale)]
  const rows = Math.max(Math.round(item.h / 1.6), 1)
  return Array.from({ length: rows + 1 }, (_, i) => {
    const y = item.y - item.h / 2 + (i * item.h) / rows
    return toShape({ type: 'line', from: [item.x - item.w / 2, y], to: [item.x + item.w / 2, y] }, false, scale)
  })
}

// Longer outlines and bigger areas get more particles.
const weight = ([ax, ay, bx, by, half]) => {
  const length = Math.hypot(bx - ax, by - ay)
  return (length + 2 * half) * 2 + length * half * 0.08
}

/**
 * How many particles each slot of a pattern gets: its largest size over all the keyframes.
 *
 * @param {import('../data/patterns.js').Keyframe[]} keyframes
 * @param {number} budget the most particles in total
 * @returns {Array<[string, number]>} slot id and count, in drawing order
 */
export function shares(keyframes, budget) {
  const largest = new Map()
  for (const { items } of keyframes) {
    for (const [id, item] of Object.entries(items)) {
      largest.set(id, Math.max(largest.get(id) ?? 0, weight(toShape(item, false, 10))))
    }
  }
  const total = [...largest.values()].reduce((sum, w) => sum + w, 0)
  // Areas are drawn first, so that they never cover the items on top of them.
  const isArea = (id) => keyframes.some(({ items }) => items[id]?.type === 'area')
  return [...largest]
    .sort(([a], [b]) => isArea(b) - isArea(a))
    .map(([id, w]) => [id, Math.floor((budget * w) / total)])
}

/**
 * Particles for one step, [x, y, r, g, b] each.
 *
 * @param {object|null} previous the keyframe travelled from, or null to show `next` at once
 * @param {object} next
 * @param {{slots: Array<[string, number]>, scale: number, bg: number[], line: number[],
 *         muted: number[], accent: number[]}} options
 */
export function sketchFrame(previous, next, { slots, scale, bg, line, muted, accent }) {
  const total = slots.reduce((sum, [, count]) => sum + count, 0)
  // A slot that is not in the keyframe is parked off the canvas.
  const from = new Float32Array(total * 5).fill(-100)
  const to = new Float32Array(total * 5).fill(-100)
  const sample = (keyframe, id, count, seed, hidden) => {
    const strong = keyframe.highlight?.includes(id)
    const item = keyframe.items[id]
    const rest = item.type === 'area' || item.dim ? line : muted
    const color = hidden ? bg : strong ? accent : rest
    const shapes = toShapes(item, strong, scale).map((shape) => [...shape, ...color])
    return particles(shapes, count, false, seed)
  }
  let offset = 0
  slots.forEach(([id, count], slot) => {
    if (next.items[id]) {
      const end = sample(next, id, count, slot * 1000)
      to.set(end, offset)
      // A new slot fades in where it will be.
      const start = !previous
        ? end
        : previous.items[id]
          ? sample(previous, id, count, slot * 1000)
          : sample(next, id, count, slot * 1000, true)
      from.set(start, offset)
    }
    offset += count * 5
  })
  return { from, to }
}
