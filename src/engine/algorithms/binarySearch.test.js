import { describe, expect, test } from 'vitest'
import { buildRun } from '../buildRun.js'
import { algorithms } from '../registry.js'

const search = algorithms.find((a) => a.id === 'binary-search')
const run = (values, target) => buildRun(search.run(values, target)).snapshots
const foundAt = (s) => s.highlights.find((h) => h.role === 'found')?.indices[0]
const NOTICE = 'Input sorted for Binary Search'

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
// Every value in the input, plus targets below, between and above them (0 and negatives included).
const targetsFor = (values) => [...values, -999, 0, -3, 6, 999]

describe('Binary Search', () => {
  test.each(Object.entries(inputs))('finds exactly the present targets in %s input', (_, values) => {
    const sorted = [...values].sort((a, b) => a - b)
    for (const target of targetsFor(values)) {
      // Frozen, so any write to the input throws.
      const snapshots = run(Object.freeze([...values]), target)
      const last = snapshots.at(-1)
      expect(snapshots.map((s) => s.done).indexOf(true)).toBe(snapshots.length - 1)
      expect(last.array).toEqual(sorted)
      if (values.includes(target)) {
        expect(last.array[foundAt(last)]).toBe(target)
        expect(last.explanation).toMatch(/^Target -?\d+ found at position \d+\.$/)
      } else {
        expect(foundAt(last)).toBeUndefined()
        expect(last.explanation).toBe(`Target ${target} was not found.`)
      }
    }
  })

  test('finds the first and last positions', () => {
    expect(foundAt(run(inputs.sorted, 3).at(-1))).toBe(0)
    expect(foundAt(run(inputs.sorted, 19).at(-1))).toBe(4)
  })

  test('shows the notice only when it had to sort', () => {
    const [first, ...rest] = run([5, 1, 9], 9)
    expect(first.explanation).toBe(NOTICE)
    expect(first.array).toEqual([1, 5, 9])
    expect(rest.some((s) => s.explanation === NOTICE)).toBe(false)
    for (const values of [inputs.sorted, inputs.empty, inputs['single element'], inputs['all equal']]) {
      expect(run(values, 4).some((s) => s.explanation === NOTICE)).toBe(false)
    }
  })

  // Hand calculation for [5, 1, 9, 3, 7], sorted to [1, 3, 5, 7, 9] (not counted, notice shown).
  // One comparison per mid check:
  //   target 7: mid 2 (5 < 7, c1), mid 3 (7, c2)                    -> found,     2
  //   target 1: mid 2 (5 > 1, c1), mid 0 (1, c2)                    -> found,     2
  //   target 9: mid 2 (c1), mid 3 (7 < 9, c2), mid 4 (9, c3)        -> found,     3
  //   target 8: mid 2 (c1), mid 3 (7 < 8, c2), mid 4 (9 > 8, c3)    -> not found, 3
  // Snapshots: notice + (look + result) per check, plus a final "not found" when missing.
  test.each([
    [7, 2, 5],
    [1, 2, 5],
    [9, 3, 7],
    [8, 3, 8],
  ])('counts comparisons for target %i', (target, comparisons, length) => {
    const snapshots = run([5, 1, 9, 3, 7], target)
    expect(snapshots.at(-1).metrics).toEqual({ comparisons })
    expect(snapshots).toHaveLength(length)
  })

  test.each(Object.entries(inputs))('marks the target on every snapshot of %s input', (_, values) => {
    const sorted = [...values].sort((a, b) => a - b)
    for (const target of targetsFor(values)) {
      const snapshots = run(values, target)
      const expected = sorted.includes(target)
        ? { role: 'target', indices: sorted.flatMap((v, i) => (v === target ? [i] : [])) }
        : { role: 'target', gap: sorted.filter((v) => v < target).length }
      for (const s of snapshots) {
        expect(s.highlights.filter((h) => h.role === 'target')).toEqual([expected])
      }
      if (expected.indices) expect(expected.indices).toContain(foundAt(snapshots.at(-1)))
    }
  })

  test('puts the gap before the first, between, or after the last value', () => {
    const gapFor = (values, target) => run(values, target).at(-1).highlights.at(-1).gap
    expect(gapFor([3, 7, 11], 1)).toBe(0)
    expect(gapFor([3, 7, 11], 8)).toBe(2)
    expect(gapFor([3, 7, 11], 99)).toBe(3)
    expect(gapFor([], 5)).toBe(0)
  })

  test('marks low, mid and high on every check', () => {
    for (const s of run(inputs.random, 26).filter((s) => [3, 4, 5, 6].includes(s.line))) {
      expect(s.highlights.filter((h) => h.role === 'pointer').map((h) => h.label)).toEqual(['low', 'mid', 'high'])
    }
  })

  test.each([undefined, NaN, '7'])('throws a clear error from buildRun for target %s', (target) => {
    expect(() => buildRun(search.run([1, 2], target))).toThrow(/Binary Search needs a numeric target/)
  })

  test('points at every pseudocode line except those listed in its source comment', () => {
    const reached = new Set(
      Object.values(inputs).flatMap((values) =>
        targetsFor(values).flatMap((target) => run(values, target).map((s) => s.line)),
      ),
    )
    expect([...reached].sort((a, b) => a - b)).toEqual([0, 3, 4, 5, 6, 7])
  })

  test('produces frozen snapshots that match the registry entry', () => {
    for (const s of run(inputs.random, 26)) {
      expect(Object.isFrozen(s)).toBe(true)
      expect(Object.isFrozen(s.array)).toBe(true)
      expect(Object.isFrozen(s.metrics)).toBe(true)
      expect(s.highlights.every(Object.isFrozen)).toBe(true)
      expect(Object.keys(s.metrics)).toEqual(search.metrics)
      expect(search.pseudocode[s.line]).toBeDefined()
      expect(s.explanation).not.toBe('')
    }
  })
})
