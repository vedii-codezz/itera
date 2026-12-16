import { describe, expect, test } from 'vitest'
import { buildRun } from '../buildRun.js'
import { algorithms } from '../registry.js'

const bubble = algorithms.find((a) => a.id === 'bubble')
const run = (values) => buildRun(bubble.run(values)).snapshots

const inputs = {
  random: [29, 10, 41, 7, 33, 18, 3, 26, 14, 37, 22, 5],
  sorted: [3, 7, 11, 15, 19],
  reversed: [19, 15, 11, 7, 3],
  empty: [],
  'single element': [4],
  'all equal': [15, 15, 15, 15],
  'mixed signs': [-2, 11, -4, 13, 0],
}

describe('Bubble Sort', () => {
  test.each(Object.entries(inputs))('sorts %s input without changing it', (_, values) => {
    const original = [...values]
    const snapshots = run(values)
    expect(snapshots.at(-1).array).toEqual([...original].sort((a, b) => a - b))
    expect(values).toEqual(original)
  })

  test.each(Object.entries(inputs))('marks only the last snapshot done for %s input', (_, values) => {
    const done = run(values).map((s) => s.done)
    expect(done.indexOf(true)).toBe(done.length - 1)
  })

  // Hand calculation for [3, 1, 2, 2]
  // Pass 1 (i = 0..2):
  //   3 > 1  compare 1, swap (2 writes)  -> [1, 3, 2, 2]
  //   3 > 2  compare 2, swap (4 writes)  -> [1, 2, 3, 2]
  //   3 > 2  compare 3, swap (6 writes)  -> [1, 2, 2, 3]
  // Pass 2 (i = 0..1, the last element is fixed):
  //   1 > 2  no   compare 4
  //   2 > 2  no   compare 5
  //   No swaps, so stop early. Total: 5 comparisons, 6 writes.
  // Snapshots: pass 1 = 3 compares + 3 swaps + 1 pass end = 7,
  //            pass 2 = 2 compares + 1 pass end = 3, plus done = 11.
  test('counts comparisons and writes on a hand-computed input', () => {
    const snapshots = run([3, 1, 2, 2])
    expect(snapshots.at(-1).metrics).toEqual({ comparisons: 5, writes: 6 })
    expect(snapshots).toHaveLength(11)
  })

  test('exits after one pass on sorted input', () => {
    expect(run(inputs.sorted).at(-1).metrics).toEqual({ comparisons: 4, writes: 0 })
  })

  test('points at every pseudocode line except those listed in its source comment', () => {
    const reached = new Set(Object.values(inputs).flatMap((values) => run(values).map((s) => s.line)))
    expect([...reached].sort((a, b) => a - b)).toEqual([3, 4, 6, 7])
  })

  test('produces frozen snapshots that match the registry entry', () => {
    for (const s of run(inputs.random)) {
      expect(Object.isFrozen(s)).toBe(true)
      expect(Object.isFrozen(s.array)).toBe(true)
      expect(Object.isFrozen(s.metrics)).toBe(true)
      expect(s.highlights.every(Object.isFrozen)).toBe(true)
      expect(Object.keys(s.metrics)).toEqual(bubble.metrics)
      expect(bubble.pseudocode[s.line]).toBeDefined()
      expect(s.explanation).not.toBe('')
    }
  })
})
