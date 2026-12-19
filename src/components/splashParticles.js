// Pure: turns drawn text into particle positions, and moves the particles.

const SPRING = 40 // pull towards home, per second squared
const DAMPING = 10
const PUSH = 3000 // strongest push from the pointer, px per second squared
const MAX_DT = 1 / 30 // a long pause (hidden tab) must not throw particles away

/** A repeatable number from 0 to 1. */
const hash = (i, k) => {
  const x = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453
  return x - Math.floor(x)
}

/**
 * Evenly spaced points on the opaque pixels of an image, at most `cap` of them.
 *
 * @param {{data: Uint8ClampedArray, width: number, height: number}} image RGBA, as from getImageData
 * @param {number} cap
 * @returns {{points: Float32Array, spacing: number}} points are x, y pairs
 */
export function samplePoints({ data, width, height }, cap) {
  let filled = 0
  for (let i = 3; i < data.length; i += 4) if (data[i] > 128) filled++
  let spacing = Math.max(Math.sqrt(filled / cap), 1)
  for (;;) {
    const found = []
    for (let y = spacing / 2; y < height; y += spacing) {
      for (let x = spacing / 2; x < width; x += spacing) {
        if (data[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] > 128) found.push(x, y)
      }
    }
    if (found.length / 2 <= cap) return { points: Float32Array.from(found), spacing }
    spacing *= 1.02
  }
}

/** Where particles start: spread over the whole screen. */
export const scatter = (count, width, height) =>
  Float32Array.from({ length: count * 2 }, (_, i) => hash(i >> 1, (i % 2) + 1) * (i % 2 ? height : width))

/** The push on a particle at x, y away from the pointer: none outside `radius`, strongest at the pointer. */
export function hoverForce(x, y, pointer, radius, strength = PUSH) {
  const [dx, dy] = [x - pointer.x, y - pointer.y]
  const distance = Math.hypot(dx, dy)
  if (distance >= radius) return [0, 0]
  const force = strength * (1 - distance / radius)
  // Right under the pointer there is no direction: push to the right.
  return distance === 0 ? [force, 0] : [(dx / distance) * force, (dy / distance) * force]
}

/**
 * Moves every particle on by `dt` seconds, changing `positions` and `velocities` in place.
 *
 * @returns {boolean} whether anything is still moving
 */
export function step({ positions, velocities, home }, dt, pointer = null, radius = 0) {
  const time = Math.min(dt, MAX_DT)
  let moving = false
  for (let i = 0; i < home.length; i += 2) {
    const push = pointer ? hoverForce(positions[i], positions[i + 1], pointer, radius) : [0, 0]
    for (let axis = 0; axis < 2; axis++) {
      const at = i + axis
      const pull = SPRING * (home[at] - positions[at]) + push[axis]
      const acceleration = pull - DAMPING * velocities[at]
      velocities[at] += acceleration * time
      positions[at] += velocities[at] * time
      if (Math.abs(velocities[at]) > 1 || Math.abs(acceleration) > 8) moving = true
    }
  }
  return moving
}
