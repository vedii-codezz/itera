// Pure: the Splash page's particle orb. A shell of points spread evenly over a sphere, with the Itera
// "I" inside it, turned and drawn flat. Written for Itera; no third-party example code.

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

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

// The "I": a stem with a bar above and below, as [centre y, half width, half height]. It is tall, so that
// its bars clear the wordmark drawn over it (at about 0.5 either way).
const STROKES = [
  [-0.64, 0.24, 0.07],
  [0, 0.06, 0.57],
  [0.64, 0.24, 0.07],
]

/** `count` points filling the "I", shared out by area, with a little depth. */
export function markPoints(count) {
  const out = new Float32Array(count * 3)
  const area = STROKES.map(([, w, h]) => w * h)
  const total = area.reduce((sum, a) => sum + a, 0)
  for (let i = 0; i < count; i++) {
    // Three sequences that fill evenly: which stroke, then where across and down it.
    let pick = (((i + 0.5) * 0.618034) % 1) * total
    let k = 0
    while (k < STROKES.length - 1 && pick > area[k]) pick -= area[k++]
    const [y, w, h] = STROKES[k]
    const across = ((i + 0.5) * 0.754878) % 1
    const down = ((i + 0.5) * 0.569840) % 1
    out.set([(across * 2 - 1) * w, y + (down * 2 - 1) * h, ((i % 5) - 2) * 0.02], i * 3)
  }
  return out
}

function turn(points, i, yaw, pitch) {
  const [x, y, z] = [points[i], points[i + 1], points[i + 2]]
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)]
  const [x1, z1] = [x * cy + z * sy, z * cy - x * sy]
  return [x1, y * cp - z1 * sp]
}

/**
 * The particles for one frame, [x, y, r, g, b] each, in a square `size` pixels wide.
 *
 * @param {{shell: Float32Array, mark: Float32Array, size: number, time: number, reveal: number,
 *          tilt: [number, number], squeeze: number, muted: number[], accent: number[]}} frame
 *   `reveal` goes from 0 (nothing) to 1; `tilt` leans towards the pointer, each from -1 to 1;
 *   `squeeze` is 0 at rest and above 0 while pressed in.
 */
export function orbFrame({ shell, mark, size, time, reveal, tilt, squeeze, muted, accent }) {
  const shellCount = shell.length / 3
  const out = new Float32Array((shellCount + mark.length / 3) * 5).fill(-100)
  // It opens a little wider than it rests, and settles. 0.44 leaves room for that and for the springing.
  const radius = size * 0.44 * (1 + 0.1 * (1 - reveal)) * (1 - squeeze)
  const sway = Math.sin(time * 0.4) * 0.35
  const nod = Math.sin(time * 0.27) * 0.15
  const place = (at, x, y, color) => out.set([size / 2 + x * radius, size / 2 + y * radius, ...color], at * 5)

  for (let i = 0; i < shellCount; i++) {
    // Each particle appears at its own moment.
    if ((i * 0.618034) % 1 >= reveal) continue
    const [x, y] = turn(shell, i * 3, time * 0.12 + sway + tilt[0] * 0.4, nod + tilt[1] * 0.4)
    place(i, x, y, muted)
  }
  // The mark only sways, so that it stays readable.
  for (let i = 0; i < mark.length / 3; i++) {
    if ((i * 0.618034) % 1 >= reveal) continue
    const [x, y] = turn(mark, i * 3, sway * 0.6 + tilt[0] * 0.2, nod * 0.6 + tilt[1] * 0.2)
    place(shellCount + i, x, y, accent)
  }
  return out
}

/** One step of the spring that brings a squeeze back. Returns [position, speed]. */
export function spring(position, speed, dt) {
  const next = speed + (-220 * position - 11 * speed) * dt
  return [position + next * dt, next]
}
