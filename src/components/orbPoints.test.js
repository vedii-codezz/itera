import { expect, test } from 'vitest'
import { clearBand, LURE_COUNT, orbFrame, spherePoints } from './orbPoints.js'

const base = {
  shell: spherePoints(600),
  arc: 40,
  center: { x: 400, y: 300 },
  radius: 200,
  time: 3,
  reveal: 1,
  lure: null,
  release: 0,
  stream: 0,
  target: { x: 900, y: 320 },
  colors: { bg: [0, 0, 0], mint: [0, 1, 0], champagne: [1, 0, 0] },
}
const drawn = (frame) => {
  const buffer = orbFrame({ ...base, ...frame })
  return Array.from({ length: buffer.length / 5 }, (_, i) => buffer.slice(i * 5, i * 5 + 5)).filter(([x]) => x !== -100)
}
const gold = (list) => list.filter(([, , r]) => r === 1)

test('the shell lies on the sphere', () => {
  const points = spherePoints(500)
  for (let i = 0; i < 500; i++) expect(Math.hypot(...points.slice(i * 3, i * 3 + 3))).toBeCloseTo(1, 5)
})

test('nothing is drawn where the wordmark crosses the orb', () => {
  expect(clearBand(0.3)).toBe(0)
  expect(clearBand(0.8)).toBe(1)
  for (const time of [0, 7, 30]) {
    for (const [, y] of drawn({ time })) expect(Math.abs(y - 300)).toBeGreaterThan(0.44 * 200)
  }
})

test('gold is only a small arc on the rim, up and to the left', () => {
  const arc = gold(drawn({}))
  expect(arc).toHaveLength(40)
  for (const [x, y] of arc) {
    expect(Math.hypot(x - 400, y - 300)).toBeCloseTo(200, 3)
    expect(x).toBeLessThan(400)
    expect(y).toBeLessThan(300)
  }
})

test('the far side is dimmer than the near side', () => {
  const shades = drawn({}).filter(([, , r]) => r === 0).map(([, , , g]) => g)
  expect(Math.min(...shades)).toBeLessThan(0.25)
  expect(Math.max(...shades)).toBeGreaterThan(0.6)
})

test('it turns once in 45 to 60 seconds', () => {
  const at = (time) => orbFrame({ ...base, time }).slice(0, 2000)
  expect(at(52)).toEqual(at(0))
  expect(at(26)).not.toEqual(at(0))
})

test('hovering sends a few gold particles towards the link', () => {
  const lured = gold(drawn({ lure: { x: 400, y: 700 } }))
  expect(lured).toHaveLength(40 + LURE_COUNT)
  for (const [, y] of lured.slice(40)) expect(y).toBeGreaterThanOrEqual(500) // below the orb, off the letters
})

test('leaving loosens the rim, then streams everything to the target', () => {
  const reach = (list) => Math.max(...list.map(([x, y]) => Math.hypot(x - 400, y - 300)))
  expect(reach(drawn({ release: 1 }))).toBeGreaterThan(reach(drawn({})) * 1.1)
  for (const [x, y] of drawn({ release: 1, stream: 1 })) {
    expect(x).toBeCloseTo(900, 3)
    expect(y).toBeCloseTo(320, 3)
  }
})
