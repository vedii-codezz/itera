import { expect, test } from 'vitest'
import { contourPath } from './contourPath'

const numbers = (d: string) => d.match(/-?\d+(\.\d+)?/g)!.map(Number)

test('a bump of height 0 is flat: every y is the baseline', () => {
  const ys = numbers(contourPath(100, 40, 400, 20, 0)).filter((_, i) => i % 2 === 1)
  expect(new Set(ys)).toEqual(new Set([20]))
})

test('the bump rises by `rise` above the baseline, over the active item', () => {
  const d = contourPath(100, 40, 400, 20, 8)
  const ys = numbers(d).filter((_, i) => i % 2 === 1)
  expect(Math.min(...ys)).toBe(12)
  expect(Math.max(...ys)).toBe(20)
  // The top runs between the item's edges (less the 4px inset): L 136 12.
  expect(d).toContain('L 136 12')
})

test('it starts and ends on the baseline and never leaves 0..total', () => {
  for (const [center, half] of [[10, 40], [390, 40], [200, 300]]) {
    const d = contourPath(center, half, 400, 20, 8)
    const n = numbers(d)
    expect(n[1]).toBe(20)
    expect(n.at(-1)).toBe(20)
    const xs = n.filter((_, i) => i % 2 === 0)
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(0)
    expect(Math.max(...xs)).toBeLessThanOrEqual(400)
  }
})
