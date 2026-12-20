import { expect, test } from 'vitest'
import { samplePoints } from './splashParticles.js'

// An image that is transparent except for a filled rectangle.
function image(width, height, [x0, y0, x1, y1]) {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) data[(y * width + x) * 4 + 3] = 255
  return { data, width, height }
}
const pairs = (list) => Array.from({ length: list.length / 2 }, (_, i) => [list[i * 2], list[i * 2 + 1]])

test('samples only opaque pixels, evenly, and no more than the cap', () => {
  const source = image(200, 100, [20, 10, 180, 90])
  const { points } = samplePoints(source, 500)
  const found = pairs(points)
  expect(found.length).toBeLessThanOrEqual(500)
  expect(found.length).toBeGreaterThan(400)
  for (const [x, y] of found) expect(x >= 20 && x < 180 && y >= 10 && y < 90).toBe(true)
  const top = found.filter(([, y]) => y < 50).length
  expect(Math.abs(top - (found.length - top))).toBeLessThan(found.length * 0.1)
  expect(samplePoints(source, 500).points).toEqual(points)
})

test('takes every pixel when there are fewer than the cap, and nothing from an empty image', () => {
  expect(samplePoints(image(10, 10, [2, 2, 5, 5]), 100).points).toHaveLength(18)
  expect(samplePoints(image(10, 10, [0, 0, 0, 0]), 100).points).toHaveLength(0)
})
