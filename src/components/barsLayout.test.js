import { describe, expect, test } from 'vitest'
import { layoutBars, PAD, PLOT } from './barsLayout.js'

const snapshot = (array, highlights = [], aux) => ({ array, highlights, aux })

describe('layoutBars', () => {
  test('gives 48 values 48 bars that fit a 328px screen', () => {
    const view = layoutBars(snapshot(Array.from({ length: 48 }, (_, i) => i - 24)), 328)
    expect(view.bars).toHaveLength(48)
    expect(view.bars.at(-1).x + view.bars.at(-1).width).toBeLessThanOrEqual(328 - PAD)
    expect(view.showValues).toBe(false)
  })

  test('hangs negative bars below the zero baseline', () => {
    const { bars, baseline } = layoutBars(snapshot([5, -5, 0]), 640)
    expect(bars[0].y + bars[0].height).toBeCloseTo(baseline)
    expect(bars[1].y).toBeCloseTo(baseline)
    expect(bars[0].height).toBeCloseTo(PLOT / 2)
    expect(bars[2].height).toBe(2)
  })

  test.each([[[]], [[0, 0]], [[-3, -3]]])('has only finite geometry for %j', (array) => {
    const view = layoutBars(snapshot(array, [{ role: 'target', gap: 0 }]), 640)
    const numbers = [view.baseline, view.gap, ...view.bars.flatMap((b) => [b.x, b.y, b.width, b.height])]
    expect(numbers.every(Number.isFinite)).toBe(true)
  })

  test('places the gap before the first bar and after the last', () => {
    const gapAt = (gap) => layoutBars(snapshot([1, 2, 3], [{ role: 'target', gap }]), 316).gap
    expect(gapAt(0)).toBe(PAD)
    expect(gapAt(3)).toBe(316 - PAD)
  })

  test('picks one fill when a bar has several roles, and keeps them all', () => {
    const view = layoutBars(
      snapshot([1], [
        { role: 'pointer', indices: [0], label: 'mid' },
        { role: 'found', indices: [0] },
        { role: 'target', indices: [0] },
      ]),
      640,
    )
    expect(view.bars[0].fill).toBe('found')
    expect(view.bars[0].roles).toEqual(['pointer', 'found', 'target'])
  })

  test('keeps the scale steady while a key is lifted out of the array', () => {
    const before = layoutBars(snapshot([2, 9]), 640, { hasAux: true })
    const during = layoutBars(snapshot([2, 2], [], [{ label: 'key', values: [9], start: 1, next: 0 }]), 640, {
      hasAux: true,
    })
    expect(during.baseline).toBe(before.baseline)
    expect(during.bars[0].height).toBeCloseTo(before.bars[0].height)
  })
})
