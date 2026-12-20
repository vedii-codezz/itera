// Pure: fills shapes with particles, and says which two page sections the screen is between.
// A shape is [ax, ay, bx, by, halfThickness, cornerRadius, ...paint], in CSS pixels.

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
