// Pure: particles for the Landing hero, [x, y, r, g, b] each, inside a box on the screen.
import { particles } from './morphTargets.js'
import { shares, sketchFrame } from './sketchParticles.js'

/** A copy padded to `count` particles, the spare ones parked off screen. */
function padded(points, count) {
  const out = new Float32Array(count * 5).fill(-100)
  out.set(points)
  return out
}

/**
 * One column per value. `values` is a shuffle of 1..n, and value v always owns the same particles, so a
 * swap makes two columns of particles change places.
 *
 * @param {number[]} values
 * @param {number[]} compared indices drawn in the accent colour
 */
export function barField(values, compared, { left, top, width, height }, count, { muted, accent }) {
  const each = Math.floor(count / values.length)
  const slot = width / values.length
  const bottom = top + height
  const out = new Float32Array(each * values.length * 5)
  values.forEach((value, i) => {
    const x = left + (i + 0.5) * slot
    const color = compared.includes(i) ? accent : muted
    const column = [x, bottom, x, bottom - (value / values.length) * height, slot * 0.32, 0, ...color]
    out.set(particles([column], each, false, value * 1000), (value - 1) * each * 5)
  })
  return padded(out, count)
}

/** A Library sketch (a keyframe on a 100 by 60 stage), as large as fits in the middle of the box. */
export function sketchField(keyframe, { left, top, width, height }, count, colors) {
  const scale = Math.min(width / 100, height / 60)
  const slots = shares([keyframe], count)
  const { to } = sketchFrame(null, keyframe, { slots, scale, ...colors })
  for (let i = 0; i < to.length; i += 5) {
    to[i] += left + (width - 100 * scale) / 2
    to[i + 1] += top + (height - 60 * scale) / 2
  }
  return padded(to, count)
}

/** Part of the way from one buffer to another, eased. */
export function blend(from, to, t) {
  const eased = t * t * (3 - 2 * t)
  return to.map((value, i) => from[i] + (value - from[i]) * eased)
}
