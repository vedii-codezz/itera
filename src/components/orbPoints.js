// Pure: the Splash page's particle orb. A shell of points spread evenly over a sphere, turned and drawn
// flat, with a small gold arc on its rim. Written for Itera; no third-party example code.

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))
const TURN_S = 52 // one revolution: the guide asks for 45 to 60 seconds
const PITCH = 0.3 // leans the sphere, so that its turning shows
const ARC = [225, 255] // degrees, clockwise from three o'clock: up and to the left
export const LURE_COUNT = 10

/** `count` points on a sphere of radius 1, by the Fibonacci lattice: [x, y, z, ...]. */
export function spherePoints(count) {
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count
    const ring = Math.sqrt(1 - y * y)
    out.set([Math.cos(i * GOLDEN_ANGLE) * ring, y, Math.sin(i * GOLDEN_ANGLE) * ring], i * 3)
  }
  return out
}

/** Turned about the upright axis, then leaned: [x, y, z], z towards the viewer. */
function turn(points, i, yaw) {
  const [x, y, z] = [points[i], points[i + 1], points[i + 2]]
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(PITCH), Math.sin(PITCH)]
  const [x1, z1] = [x * cy + z * sy, z * cy - x * sy]
  return [x1, y * cp - z1 * sp, y * sp + z1 * cp]
}

const clamp = (t) => Math.min(Math.max(t, 0), 1)
const smooth = (t) => t * t * (3 - 2 * t)

/** How much of the shell shows at height y (in radii): none where the wordmark crosses it. */
export const clearBand = (y) => smooth(clamp((Math.abs(y) - 0.44) / 0.2))

/**
 * The particles for one frame, [x, y, r, g, b] each, in CSS pixels: the shell, the arc, then the few
 * that drift towards the Enter link.
 *
 * @param {{shell: Float32Array, arc: number, center: {x: number, y: number}, radius: number, time: number,
 *          reveal: number, lure: {x: number, y: number}|null, release: number, stream: number,
 *          target: {x: number, y: number}, colors: {bg: number[], mint: number[], champagne: number[]}}} frame
 *   `reveal`, `release` and `stream` go from 0 to 1; `release` loosens the rim on the way out, and
 *   `stream` draws the particles in a narrow line to `target`.
 */
export function orbFrame({ shell, arc, center, radius, time, reveal, lure, release, stream, target, colors }) {
  const shellCount = shell.length / 3
  const out = new Float32Array((shellCount + arc + LURE_COUNT) * 5).fill(-100)
  const { bg, mint, champagne } = colors

  /** x and y in radii from the centre. */
  function place(at, x, y, color) {
    const n = (at * 0.618034) % 1
    if (n >= reveal) return // each particle appears at its own moment
    const loose = 1 + 0.2 * release * clamp((Math.hypot(x, y) - 0.6) / 0.4)
    let px = center.x + x * loose * radius
    let py = center.y + y * loose * radius
    const t = smooth(clamp((stream - n * 0.35) / 0.65))
    if (t > 0) {
      // By way of a point level with the target, which gathers them into one narrow stream.
      const [mx, my, a] = [(px + target.x) / 2, target.y, 1 - t]
      px = a * a * px + 2 * a * t * mx + t * t * target.x
      py = a * a * py + 2 * a * t * my + t * t * target.y
    }
    out.set([px, py, ...color], at * 5)
  }

  const yaw = (time / TURN_S) * 2 * Math.PI
  for (let i = 0; i < shellCount; i++) {
    const [x, y, z] = turn(shell, i * 3, yaw)
    // Dimmer on the far side, and clear where the letters are.
    const alpha = clearBand(y) * (0.18 + (0.5 * (z + 1)) / 2)
    if (alpha > 0.07) place(i, x, y, bg.map((c, k) => c + (mint[k] - c) * alpha))
  }
  const rim = (t) => {
    const angle = ((ARC[0] + (ARC[1] - ARC[0]) * t) * Math.PI) / 180
    return [Math.cos(angle), Math.sin(angle)]
  }
  for (let i = 0; i < arc; i++) place(shellCount + i, ...rim((i + 0.5) / arc), champagne)

  if (lure) {
    const from = { x: center.x, y: center.y + radius } // the foot of the rim, clear of the letters
    for (let k = 0; k < LURE_COUNT; k++) {
      const t = (time * 0.5 + k / LURE_COUNT) % 1
      const px = from.x + (lure.x - from.x) * t + Math.sin(k * 7 + t * 5) * 8
      const py = from.y + (lure.y - from.y) * t
      out.set([px, py, ...champagne], (shellCount + arc + k) * 5)
    }
  }
  return out
}
