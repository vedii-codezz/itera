// Pure: turns a bar layout into particles, and works out where each bar came from on a step.
import { STEP_MS } from '../playback/playbackController.js'
import { particles } from './morphTargets.js'

/** How long particles travel for one step. At 4x they jump to the end state rather than lag. */
export const travelMs = (speed) => (speed >= 4 ? 0 : (STEP_MS / speed) * 0.6)

const changedAt = (a, b) => b.flatMap((value, i) => (value === a[i] ? [] : [i]))

/** A seek, a restart or a new input: nothing should travel. One step changes two values at most. */
export const isJump = (previous, next) =>
  previous.array.length !== next.array.length || changedAt(previous.array, next.array).length > 2

/**
 * Which bar each bar's value came from, comparing two neighbouring snapshots in either direction.
 *
 * @returns {Map<number, ['bar'|'aux', number]>} array index to the place it travels from
 */
export function stepMotion(previous, next) {
  const from = new Map()
  if (!previous || previous.array.length !== next.array.length) return from
  const [a, b] = [previous.array, next.array]
  const changed = changedAt(a, b)
  if (changed.length === 2) {
    const [i, j] = changed
    if (b[i] === a[j] && b[j] === a[i]) from.set(i, ['bar', j]).set(j, ['bar', i])
  } else if (changed.length === 1) {
    // A write: from the buffer that held the value, or else from a neighbour.
    const [k] = changed
    const buffer = previous.aux?.find((aux) => aux.values[aux.next] === b[k])
    const neighbour = [k - 1, k + 1].find((i) => a[i] === b[k])
    if (buffer) from.set(k, ['aux', buffer.start + buffer.next])
    else if (neighbour !== undefined) from.set(k, ['bar', neighbour])
  }
  return from
}

// At rest muted; every highlighted role is the accent, and is told apart by its spread and its marker.
const colorOf = (role) => (role === 'default' ? 'muted' : role === 'sorted' || role === 'found' ? 'accent' : 'active')
// Highlighted bars spread sideways; never up or down, which would change the value read.
const SPREAD = { compare: 1.5, swap: 3, write: 3, pivot: 2, found: 2, sorted: 0.5 }

const column = ({ x, y, width, height }, paint, spread = 0) => ({
  shape: [x + width / 2, y + height, x + width / 2, y, width / 2, 0, ...paint],
  spread,
})
const line = (ax, ay, bx, by, half, paint) => ({ shape: [ax, ay, bx, by, half, 0, ...paint], spread: 0 })

/** Every place particles can be, keyed so that the same key is the same bar on every step. */
function places(view, snapshot, color) {
  const found = new Map()
  view.bars.forEach((bar) => {
    const paint = color(colorOf(bar.fill))
    const spread = SPREAD[bar.fill]
    found.set(`bar${bar.i}`, column(bar, paint, spread))
    // A dense edge at the value's end, so heights stay readable when bars are narrow.
    const end = bar.value < 0 ? bar.y + bar.height : bar.y
    found.set(`cap${bar.i}`, { ...line(bar.x, end, bar.x + bar.width, end, 0.5, paint), spread })
  })
  view.buffers.forEach((buffer, n) => {
    const { start } = snapshot.aux[n]
    buffer.bars.forEach((bar, i) => {
      const name = bar.used ? 'line' : bar.next && buffer.label !== 'key' ? 'active' : 'muted'
      found.set(`aux${start + i}`, column(bar, color(name)))
    })
  })
  const under = view.plotBottom
  view.spans.forEach(({ role, x, width }) => {
    if (role === 'range') {
      // The search window or active range: a frame, and the bracket under it.
      const [left, right, top, edge] = [x + 1, x + width - 1, view.plotTop, color('line')]
      found.set('window-top', line(left, top, right, top, 1, edge))
      found.set('window-left', line(left, top, left, under, 1, edge))
      found.set('window-right', line(right, top, right, under, 1, edge))
      found.set('range', line(left, under + 68, right, under + 68, 1, color('muted')))
    } else {
      found.set('best', line(x + 1, under + 76, x + width - 1, under + 76, 2, color('accent')))
    }
  })
  return found
}

const EXTRAS = ['window-top', 'window-left', 'window-right', 'range', 'best']

function sample(place, count, seed) {
  if (!place) {
    // Not there: parked off the canvas.
    return new Float32Array(count * 5).fill(-100)
  }
  const points = particles([place.shape], count, false, seed)
  if (place.spread) for (let i = 0; i < count; i++) points[i * 5] += i % 2 ? place.spread : -place.spread
  return points
}

/**
 * Particles for one step: where they start and where they end. Every place has a fixed share of the
 * budget, so a particle stays with its bar while the heights change.
 *
 * @param {{view: object, snapshot: object}|null} previous laid out at the same width as `next`
 * @param {{view: object, snapshot: object}} next
 * @param {{budget: number, hasAux: boolean, color: (name: string) => number[]}} options
 */
export function barFrame(previous, next, { budget, hasAux, color }) {
  const before = previous && places(previous.view, previous.snapshot, color)
  const after = places(next.view, next.snapshot, color)
  const motion = stepMotion(previous?.snapshot, next.snapshot)
  const size = next.snapshot.array.length
  const each = (share) => Math.max(Math.floor((budget * share) / size), 1)
  // The shares, five extras included, add up to 1: the budget is a real cap.
  const slots = [
    ...Array.from({ length: size }, (_, i) => [`bar${i}`, each(0.65), motion.get(i)?.join('')]),
    ...Array.from({ length: size }, (_, i) => [`cap${i}`, each(0.11), motion.get(i)?.join('').replace('bar', 'cap')]),
    ...(hasAux ? Array.from({ length: size }, (_, i) => [`aux${i}`, each(0.09)]) : []),
    ...EXTRAS.map((key) => [key, Math.floor(budget * 0.03)]),
  ]
  const total = slots.reduce((sum, [, count]) => sum + count, 0)
  const from = new Float32Array(total * 5)
  const to = new Float32Array(total * 5)
  let offset = 0
  slots.forEach(([key, count, source = key], seed) => {
    const end = after.get(key)
    // What appears or disappears does so in place.
    const start = end && (before?.get(source) ?? before?.get(key) ?? end)
    from.set(sample(start, count, seed * 1000), offset)
    to.set(sample(end, count, seed * 1000), offset)
    offset += count * 5
  })
  return { from, to }
}
