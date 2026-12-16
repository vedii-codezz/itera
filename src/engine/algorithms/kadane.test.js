import { describe, expect, test } from 'vitest'
import { buildRun } from '../buildRun.js'
import { algorithms } from '../registry.js'

const kadane = algorithms.find((a) => a.id === 'kadane')
const run = (values) => buildRun(kadane.run(values)).snapshots
const bestRange = (s) => s.highlights.find((h) => h.role === 'best').range

const inputs = {
  random: [29, -10, 41, -70, 33, 18, -3, 26, -14, 37, -22, 5],
  sorted: [3, 7, 11, 15, 19],
  reversed: [19, 15, 11, 7, 3],
  empty: [],
  'single element': [4],
  'all equal': [15, 15, 15, 15],
  'duplicate heavy': [5, -20, 12, 5, -20, 12, 5, 12, -20, 5, 12, -20],
  'mixed signs': [-2, 11, -4, 13, 0],
  'all negative': [-8, -3, -11, -5],
}

// Every non-empty subarray, the slow and obvious way.
const bruteForce = (values) =>
  values.length === 0
    ? 0
    : Math.max(
        ...values.flatMap((_, i) =>
          values.slice(i).map((__, length) => values.slice(i, i + length + 1).reduce((a, b) => a + b)),
        ),
      )

describe('Kadane', () => {
  test.each(Object.entries(inputs))('finds the largest sum for %s input', (_, values) => {
    // Frozen, so any write to the input throws.
    const snapshots = run(Object.freeze([...values]))
    const last = snapshots.at(-1)
    expect(snapshots.map((s) => s.done).indexOf(true)).toBe(snapshots.length - 1)
    expect(last.metrics.bestSum).toBe(bruteForce(values))
    expect(last.array).toEqual(values)
    if (values.length > 0) {
      const [from, to] = bestRange(last)
      expect(values.slice(from, to + 1).reduce((a, b) => a + b)).toBe(last.metrics.bestSum)
    }
  })

  // Hand calculation for [2, -3, 4, -1, 2]; start current = best = 2.
  //   i = 1: -3 > -1 no, extend to -1 (c1); -1 > 2 no (c2)
  //   i = 2:  4 >  3 yes, restart at 4 (c3); 4 > 2 yes, best 4 at 2..2 (c4)
  //   i = 3: -1 >  3 no, extend to 3 (c5);   3 > 4 no (c6)
  //   i = 4:  2 >  5 no, extend to 5 (c7);   5 > 4 yes, best 5 at 2..4 (c8)
  // Total: 8 comparisons, current 5, best 5.
  // Snapshots: start 1 + (3 + 4 + 3 + 4) + done 1 = 16.
  test('counts and sums on a hand-computed mixed input', () => {
    const snapshots = run([2, -3, 4, -1, 2])
    expect(snapshots.at(-1).metrics).toEqual({ comparisons: 8, currentSum: 5, bestSum: 5 })
    expect(bestRange(snapshots.at(-1))).toEqual([2, 4])
    expect(snapshots).toHaveLength(16)
  })

  // Hand calculation for [-3, -1, -2]; start current = best = -3.
  //   i = 1: -1 > -4 yes, restart at -1 (c1); -1 > -3 yes, best -1 at 1..1 (c2)
  //   i = 2: -2 > -3 yes, restart at -2 (c3); -2 > -1 no (c4)
  // Total: 4 comparisons, current -2, best -1 (the largest element).
  test('returns the largest element when all values are negative', () => {
    const last = run([-3, -1, -2]).at(-1)
    expect(last.metrics).toEqual({ comparisons: 4, currentSum: -2, bestSum: -1 })
    expect(bestRange(last)).toEqual([1, 1])
  })

  test('points at every pseudocode line except those listed in its source comment', () => {
    const reached = new Set(Object.values(inputs).flatMap((values) => run(values).map((s) => s.line)))
    expect([...reached].sort((a, b) => a - b)).toEqual([0, 2, 3, 4, 5, 6, 7])
  })

  test('produces frozen snapshots that match the registry entry', () => {
    for (const s of run(inputs.random)) {
      expect(Object.isFrozen(s)).toBe(true)
      expect(Object.isFrozen(s.array)).toBe(true)
      expect(Object.isFrozen(s.metrics)).toBe(true)
      expect(s.highlights.every(Object.isFrozen)).toBe(true)
      expect(Object.keys(s.metrics)).toEqual(kadane.metrics)
      expect(kadane.pseudocode[s.line]).toBeDefined()
      expect(s.explanation).not.toBe('')
    }
  })
})
