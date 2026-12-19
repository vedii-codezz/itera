// The Splash page's particles, held for the Landing page so that they morph into its first scene.
// A module variable, not router state: a reload or a later visit must not replay it.

const FRESH_MS = 1500
let held = null

/** @param {Float32Array|null} positions x, y pairs */
export function holdParticles(positions) {
  held = positions ? { points: positions.slice(), at: performance.now() } : null
}

export const heldParticles = () => (held && performance.now() - held.at < FRESH_MS ? held.points : null)

export function dropParticles() {
  held = null
}

/** `count` particles [x, y, r, g, b] starting on the held points, repeating them if there are fewer. */
export function entryBuffer(points, count, color) {
  const out = new Float32Array(count * 5)
  const found = points.length / 2
  for (let i = 0; i < count; i++) {
    const at = (i % found) * 2
    out.set([points[at], points[at + 1], ...color], i * 5)
  }
  return out
}
