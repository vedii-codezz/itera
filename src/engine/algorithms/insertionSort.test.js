import { describe, expect, test } from 'vitest'
import { buildRun } from '../buildRun.js'
import { algorithms } from '../registry.js'

const insertion = algorithms.find((a) => a.id === 'insertion')
const run = (values) => buildRun(insertion.run(values)).snapshots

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

describe('Insertion Sort', () => {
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
  // i = 1, key 3:
  //   2 > 3  no    compare 1. Key did not move: 0 writes.
  // i = 2, key 1:
  //   3 > 1  yes   compare 2, shift (1 write)   -> [2, 3, 3, 2]
  //   2 > 1  yes   compare 3, shift (2 writes)  -> [2, 2, 3, 2]
  //   front reached, place key (3 writes)       -> [1, 2, 3, 2]
  // i = 3, key 2:
  //   3 > 2  yes   compare 4, shift (4 writes)  -> [1, 2, 3, 3]
  //   2 > 2  no    compare 5
  //   place key (5 writes)                      -> [1, 2, 2, 3]
  // Total: 5 comparisons, 5 writes.
  // Snapshots (take key + compares + shifts + place):
  //   i = 1: 1 + 1 + 0 + 1 = 3, i = 2: 1 + 2 + 2 + 1 = 6, i = 3: 1 + 2 + 1 + 1 = 5,
  //   plus done = 15.
  test('counts comparisons and writes on a hand-computed input', () => {
    const snapshots = run([2, 3, 1, 2])
    expect(snapshots.at(-1).metrics).toEqual({ comparisons: 5, writes: 5 })
    expect(snapshots).toHaveLength(15)
  })

  test('shifts nothing on sorted input', () => {
    expect(run(inputs.sorted).at(-1).metrics).toEqual({ comparisons: 4, writes: 0 })
  })

  test('keeps equal values in their original order', () => {
    class Item {
      constructor(value, id) {
        this.value = value
        this.id = id
      }
      valueOf() {
        return this.value
      }
    }
    const items = [new Item(2, 'a'), new Item(1, 'x'), new Item(2, 'b'), new Item(1, 'y'), new Item(2, 'c')]
    // Read the generator directly: buildRun clones snapshots and would lose the identities.
    const last = [...insertion.run(items)].at(-1)
    expect(last.array.map((item) => item.id)).toEqual(['x', 'y', 'a', 'b', 'c'])
  })

  test('points at every pseudocode line except those listed in its source comment', () => {
    const reached = new Set(Object.values(inputs).flatMap((values) => run(values).map((s) => s.line)))
    expect([...reached].sort((a, b) => a - b)).toEqual([1, 3, 4, 6, 7])
  })

  test('produces frozen snapshots that match the registry entry', () => {
    for (const s of run(inputs.random)) {
      expect(Object.isFrozen(s)).toBe(true)
      expect(Object.isFrozen(s.array)).toBe(true)
      expect(Object.isFrozen(s.metrics)).toBe(true)
      expect(s.highlights.every(Object.isFrozen)).toBe(true)
      expect(Object.keys(s.metrics)).toEqual(insertion.metrics)
      expect(insertion.pseudocode[s.line]).toBeDefined()
      expect(s.explanation).not.toBe('')
    }
  })
})
