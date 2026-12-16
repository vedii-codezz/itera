import { describe, expect, test } from 'vitest'
import { buildRun } from '../buildRun.js'
import { algorithms } from '../registry.js'

const merge = algorithms.find((a) => a.id === 'merge')
const run = (values) => buildRun(merge.run(values)).snapshots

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

describe('Merge Sort', () => {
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
  // Merge [2] and [3]:
  //   2 <= 3  yes  compare 1, write 2; copy back 3           -> 2 writes
  // Merge [1] and [2]:
  //   1 <= 2  yes  compare 2, write 1; copy back 2           -> 4 writes
  // Merge [2, 3] and [1, 2]:
  //   2 <= 1  no   compare 3, write 1 (5 writes)
  //   2 <= 2  yes  compare 4, write 2 from the left (6 writes)
  //   3 <= 2  no   compare 5, write 2 (7 writes)
  //   copy back 3 (8 writes)                                 -> [1, 2, 2, 3]
  // Total: 5 comparisons, 8 writes.
  // Snapshots: 3 splits; each small merge = copy + compare + 2 writes = 4;
  //   last merge = copy + 3 compares + 4 writes = 8; plus done. 3 + 4 + 4 + 8 + 1 = 20.
  test('counts comparisons and writes on a hand-computed input', () => {
    const snapshots = run([2, 3, 1, 2])
    expect(snapshots.at(-1).metrics).toEqual({ comparisons: 5, writes: 8 })
    expect(snapshots).toHaveLength(20)
  })

  // Hand calculation for [3, 7, 11, 15, 19]. The left half takes the extra element:
  // [3, 7, 11] + [15, 19], and [3, 7, 11] is [3, 7] + [11].
  //   [3] + [7]:               3|7                -> 1 comparison,  2 writes
  //   [3, 7] + [11]:           3|11, 7|11         -> 2 comparisons, 3 writes
  //   [15] + [19]:             15|19              -> 1 comparison,  2 writes
  //   [3, 7, 11] + [15, 19]:   3|15, 7|15, 11|15  -> 3 comparisons, 5 writes
  // Total: 7 comparisons, 12 writes.
  test('still writes every merged element on sorted input', () => {
    expect(run(inputs.sorted).at(-1).metrics).toEqual({ comparisons: 7, writes: 12 })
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
    const last = [...merge.run(items)].at(-1)
    expect(last.array.map((item) => item.id)).toEqual(['x', 'y', 'a', 'b', 'c'])
  })

  test('points at every pseudocode line except those listed in its source comment', () => {
    const reached = new Set(Object.values(inputs).flatMap((values) => run(values).map((s) => s.line)))
    expect([...reached].sort((a, b) => a - b)).toEqual([2, 5, 7, 8, 9, 10, 11])
  })

  test('produces frozen snapshots that match the registry entry', () => {
    for (const s of run(inputs.random)) {
      expect(Object.isFrozen(s)).toBe(true)
      expect(Object.isFrozen(s.array)).toBe(true)
      expect(Object.isFrozen(s.metrics)).toBe(true)
      expect(s.highlights.every(Object.isFrozen)).toBe(true)
      expect(Object.keys(s.metrics)).toEqual(merge.metrics)
      expect(merge.pseudocode[s.line]).toBeDefined()
      expect(s.explanation).not.toBe('')
    }
  })
})
