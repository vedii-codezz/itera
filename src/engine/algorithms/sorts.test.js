import { describe, expect, test } from 'vitest'
import { MAX_VALUE, MAX_VALUES, MIN_VALUE } from '../../data/parseInput.js'
import { buildRun } from '../buildRun.js'
import { countingSort } from './countingSort.js'
import { heapSort } from './heapSort.js'
import { selectionSort } from './selectionSort.js'

const inputs = {
  random: [29, 10, 41, 7, 33, 18, 3, 26, 14, 37, 22, 5],
  sorted: [3, 7, 11, 15, 19],
  reversed: [19, 15, 11, 7, 3],
  empty: [],
  'single element': [4],
  duplicates: [5, 2, 5, 2, 5],
  'all equal': [15, 15, 15, 15],
  'mixed signs': [-2, 11, -4, 13, 0],
  // The most values, over the widest range.
  widest: Array.from({ length: MAX_VALUES }, (_, i) => (i % 2 ? MIN_VALUE + i : MAX_VALUE - i)),
}
const reference = (values) => [...values].sort((a, b) => a - b)

describe.each([
  ['Selection Sort', selectionSort],
  ['Heap Sort', heapSort],
  ['Counting Sort', countingSort],
])('%s', (_, generator) => {
  test.each(Object.entries(inputs))('sorts %s input without changing it, within the cap', (_name, values) => {
    const original = [...values]
    const { snapshots, truncated } = buildRun(generator(values))
    expect(truncated).toBe(false)
    expect(snapshots.at(-1).array).toEqual(reference(original))
    expect(values).toEqual(original)
    expect(snapshots.map((s) => s.done).indexOf(true)).toBe(snapshots.length - 1)
  })

  test('is deterministic, with frozen snapshots', () => {
    const { snapshots } = buildRun(generator(inputs.random))
    expect(snapshots).toEqual(buildRun(generator(inputs.random)).snapshots)
    for (const s of snapshots) {
      expect(Object.isFrozen(s) && Object.isFrozen(s.array) && Object.isFrozen(s.metrics)).toBe(true)
      expect(s.explanation).not.toBe('')
    }
  })
})

test('counts on hand-computed inputs', () => {
  const totals = (generator, values) => buildRun(generator(values)).snapshots.at(-1).metrics
  // 3 + 2 + 1 comparisons; one swap: 1 moves to the front, the rest is in place.
  expect(totals(selectionSort, [4, 2, 3, 1])).toEqual({ comparisons: 6, writes: 2 })
  // Heap [2, 1]: already a heap (1 comparison), then one swap.
  expect(totals(heapSort, [2, 1])).toEqual({ comparisons: 1, writes: 2 })
  expect(totals(countingSort, [3, 1, 2])).toEqual({ comparisons: 4, writes: 3 })
})

test('Counting Sort steps once per value read and once per value written, however wide the range', () => {
  expect(buildRun(countingSort([MAX_VALUE, MIN_VALUE])).snapshots).toHaveLength(5)
})
