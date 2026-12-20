import { expect, test } from 'vitest'
import { morphAt, particles } from './morphTargets.js'

test('morph runs 0 to 1 between adjacent sections and stops at both ends', () => {
  const centers = [400, 1200, 2000]
  expect(morphAt(centers, 0)).toEqual({ from: 0, to: 1, morph: 0 })
  expect(morphAt(centers, 800)).toEqual({ from: 0, to: 1, morph: 0.5 })
  expect(morphAt(centers, 1200)).toEqual({ from: 1, to: 2, morph: 0 })
  expect(morphAt(centers, 9999)).toEqual({ from: 2, to: 2, morph: 0 })
})

const column = [50, 200, 50, 100, 10, 0, 1]
const nodes = [90, 40, 110, 40, 10, 10, 1]

test('particles stay on their shapes, and are the same every time', () => {
  const out = particles([column], 300)
  expect(out).toEqual(particles([column], 300))
  for (let i = 0; i < 300; i++) {
    const [x, y] = out.slice(i * 3, i * 3 + 2)
    expect(x >= 39.9 && x <= 60.1 && y >= 99.9 && y <= 200.1).toBe(true)
  }
})

test('a node is round, not square', () => {
  const out = particles([nodes], 300)
  for (let i = 0; i < 300; i++) {
    expect(Math.hypot(out[i * 3] - 100, out[i * 3 + 1] - 40)).toBeLessThanOrEqual(10.01)
  }
})
