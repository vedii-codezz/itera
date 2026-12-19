import { expect, test } from 'vitest'
import { hoverForce, samplePoints, scatter, step } from './splashParticles.js'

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

test('the pointer pushes away, less with distance, and not beyond its radius', () => {
  const pointer = { x: 0, y: 0 }
  const [near, far] = [hoverForce(10, 0, pointer, 100), hoverForce(60, 0, pointer, 100)]
  expect(near[0]).toBeGreaterThan(far[0])
  expect(far[0]).toBeGreaterThan(0)
  expect(hoverForce(0, -10, pointer, 100)[1]).toBeLessThan(0)
  expect(hoverForce(100, 0, pointer, 100)).toEqual([0, 0])
  expect(hoverForce(0, 0, pointer, 100).every(Number.isFinite)).toBe(true)
})

const cloud = () => {
  const home = Float32Array.from([50, 50, 150, 80])
  return { home, positions: scatter(2, 300, 200), velocities: new Float32Array(4) }
}
const run = (state, steps, pointer, radius) => {
  let moving = true
  for (let i = 0; i < steps && moving; i++) moving = step(state, 1 / 60, pointer, radius)
  return moving
}

test('scattered particles gather at home and then stop', () => {
  const state = cloud()
  expect(run(state, 600)).toBe(false)
  state.home.forEach((value, i) => expect(Math.abs(state.positions[i] - value)).toBeLessThan(1))
})

test('a particle gives way to the pointer, then springs back', () => {
  const state = cloud()
  run(state, 600)
  run(state, 600, { x: 40, y: 50 }, 90)
  expect(state.positions[0]).toBeGreaterThan(60)
  run(state, 600)
  expect(Math.abs(state.positions[0] - 50)).toBeLessThan(1)
})

test('a very long frame does not throw particles away', () => {
  const state = cloud()
  step(state, 60)
  state.positions.forEach((value) => expect(Math.abs(value)).toBeLessThan(1000))
})
