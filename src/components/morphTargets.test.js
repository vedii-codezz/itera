import { expect, test } from 'vitest'
import { morphAt, particles, SHAPES, target } from './morphTargets.js'

test('morph runs 0 to 1 between adjacent sections and stops at both ends', () => {
  const centers = (scroll) => [400, 1200, 2000].map((c) => c - scroll)
  expect(morphAt(centers(0), 400)).toEqual({ from: 0, to: 1, morph: 0 })
  expect(morphAt(centers(400), 400)).toEqual({ from: 0, to: 1, morph: 0.5 })
  expect(morphAt(centers(800), 400)).toEqual({ from: 1, to: 2, morph: 0 })
  expect(morphAt(centers(-50), 400).morph).toBe(0)
  expect(morphAt(centers(9999), 400)).toEqual({ from: 2, to: 2, morph: 0 })
})

const rects = [
  { left: 0, top: 100, width: 50, height: 200 },
  { left: 60, top: 10, width: 300, height: 40 },
]

test('bars put every shape on the given blocks', () => {
  const shapes = target('bars', { vw: 800, vh: 600, rects })
  expect(shapes).toHaveLength(SHAPES)
  expect(shapes[0].slice(0, 5)).toEqual([25, 300, 25, 100, 25]) // upwards
  expect(shapes[1].slice(0, 5)).toEqual([60, 30, 360, 30, 20]) // to the right
  expect(shapes[2]).toEqual(shapes[0])
})

test('particles stay on their blocks, and are the same every time', () => {
  const shapes = target('bars', { vw: 800, vh: 600, rects })
  const points = particles(shapes, 500)
  expect(points).toHaveLength(1500)
  expect(particles(shapes, 500)).toEqual(points)
  const inside = (x, y, r) => x >= r.left - 0.01 && x <= r.left + r.width + 0.01 && y >= r.top - 0.01 && y <= r.top + r.height + 0.01
  for (let i = 0; i < 500; i++) expect(rects.some((r) => inside(points[i * 3], points[i * 3 + 1], r))).toBe(true)
})

test('a node is round, not square', () => {
  const node = [90, 100, 110, 100, 10, 10, 1]
  const points = particles(Array(SHAPES).fill(node), 400)
  for (let i = 0; i < 400; i++) {
    expect(Math.hypot(points[i * 3] - 100, points[i * 3 + 1] - 100)).toBeLessThanOrEqual(10.01)
  }
})

test.each(['field', 'search', 'sum', 'graph', 'tree'])('%s gives every particle a real position', (kind) => {
  const stage = { left: 20, top: 100, width: 320, height: 224 }
  const shapes = target(kind, { vw: 360, vh: 740, rects: [stage] })
  expect(shapes).toHaveLength(SHAPES)
  expect(particles(shapes, 300, kind === 'field').every(Number.isFinite)).toBe(true)
})
