import { describe, expect, test } from 'vitest'
import { buildRun } from '../buildRun.js'
import { algorithms } from '../registry.js'

const quick = algorithms.find((a) => a.id === 'quick')
const run = (values) => buildRun(quick.run(values)).snapshots

const inputs = {
  random: [29, 10, 41, 7, 33, 18, 3, 26, 14, 37, 22, 5],
  sorted: [3, 7, 11, 15, 19],
  reversed: [19, 15, 11, 7, 3],
  empty: [],
  'single element': [4],
  'all equal': [15, 15, 15, 15],
  'duplicate heavy': [5, 20, 12, 5, 20, 12, 5, 12, 20, 5, 12, 20],
  'mixed signs': [-2, 11, -4, 13, 0],
}

describe('Quick Sort', () => {
  test.each(Object.entries(inputs))('sorts %s input without changing it', (_, values) => {
    // Frozen, so any write to the input throws.
    const snapshots = run(Object.freeze([...values]))
    expect(snapshots.at(-1).array).toEqual([...values].sort((a, b) => a - b))
  })

  test.each(Object.entries(inputs))('marks only the last snapshot done for %s input', (_, values) => {
    const done = run(values).map((s) => s.done)
    expect(done.indexOf(true)).toBe(done.length - 1)
  })

  // Hand calculation for [2, 3, 1, 2]
  // Partition positions 0..3, pivot 2, i = 0:
  //   2 <= 2  yes  compare 1. i = j, so no swap: 0 writes. i = 1
  //   3 <= 2  no   compare 2
  //   1 <= 2  yes  compare 3, swap positions 1 and 2 (2 writes)  -> [2, 1, 3, 2]. i = 2
  //   place pivot: swap positions 2 and 3 (4 writes)             -> [2, 1, 2, 3]
  // Partition positions 0..1, pivot 1, i = 0:
  //   2 <= 1  no   compare 4
  //   place pivot: swap positions 0 and 1 (6 writes)             -> [1, 2, 2, 3]
  // Single positions need no work. Total: 4 comparisons, 6 writes.
  // Snapshots: first partition = pivot + 3 compares + 2 small-side + place = 7,
  //            second = pivot + compare + place = 3, plus done = 11.
  test('counts comparisons and writes on a hand-computed input', () => {
    const snapshots = run([2, 3, 1, 2])
    expect(snapshots.at(-1).metrics).toEqual({ comparisons: 4, writes: 6 })
    expect(snapshots).toHaveLength(11)
  })

  // Worst case: the pivot is always the largest value, so each partition only removes itself.
  // [3, 7, 11, 15, 19]: 4 + 3 + 2 + 1 = 10 comparisons = n(n - 1) / 2. Every swap is a self-swap.
  test('takes n(n - 1) / 2 comparisons and no writes on sorted input', () => {
    expect(run(inputs.sorted).at(-1).metrics).toEqual({ comparisons: 10, writes: 0 })
  })

  test('points at every pseudocode line except those listed in its source comment', () => {
    const reached = new Set(Object.values(inputs).flatMap((values) => run(values).map((s) => s.line)))
    expect([...reached].sort((a, b) => a - b)).toEqual([2, 4, 5, 6, 9])
  })

  test('produces frozen snapshots that match the registry entry', () => {
    for (const s of run(inputs.random)) {
      expect(Object.isFrozen(s)).toBe(true)
      expect(Object.isFrozen(s.array)).toBe(true)
      expect(Object.isFrozen(s.metrics)).toBe(true)
      expect(s.highlights.every(Object.isFrozen)).toBe(true)
      expect(Object.keys(s.metrics)).toEqual(quick.metrics)
      expect(quick.pseudocode[s.line]).toBeDefined()
      expect(s.explanation).not.toBe('')
    }
  })
})
