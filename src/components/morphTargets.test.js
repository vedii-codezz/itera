import { expect, test } from 'vitest'
import { morphAt, SHAPES, target } from './morphTargets.js'

test('morph runs 0 to 1 between adjacent sections and stops at both ends', () => {
  const centers = (scroll) => [400, 1200, 2000].map((c) => c - scroll)
  expect(morphAt(centers(0), 400)).toEqual({ from: 0, to: 1, morph: 0 })
  expect(morphAt(centers(400), 400)).toEqual({ from: 0, to: 1, morph: 0.5 })
  expect(morphAt(centers(800), 400)).toEqual({ from: 1, to: 2, morph: 0 })
  expect(morphAt(centers(-50), 400).morph).toBe(0)
  expect(morphAt(centers(9999), 400)).toEqual({ from: 2, to: 2, morph: 0 })
})

test('bars condense every shape onto the given blocks', () => {
  const rects = [
    { left: 0, top: 100, width: 50, height: 200 },
    { left: 60, top: 10, width: 300, height: 40 },
  ]
  const { shapes, soft } = target('bars', { vw: 800, vh: 600, rects })
  expect(shapes).toHaveLength(SHAPES * 8)
  expect(soft).toBe(1)
  expect([...shapes.slice(0, 5)]).toEqual([25, 300, 25, 100, 25]) // upwards
  expect([...shapes.slice(8, 13)]).toEqual([60, 30, 360, 30, 20]) // to the right
  expect([...shapes.slice(16, 21)]).toEqual([...shapes.slice(0, 5)])
})

test.each(['field', 'search', 'sum', 'graph', 'tree'])('%s fills every shape with real numbers', (kind) => {
  const stage = { left: 20, top: 100, width: 320, height: 224 }
  const { shapes } = target(kind, { vw: 360, vh: 740, rects: [stage] })
  expect(shapes).toHaveLength(SHAPES * 8)
  expect(shapes.every(Number.isFinite)).toBe(true)
})
