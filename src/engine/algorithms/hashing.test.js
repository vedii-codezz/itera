import { describe, expect, test } from 'vitest'
import { defaultInput, structureInputs } from '../../data/structureInputs.js'
import { buildRun } from '../buildRun.js'
import { hash, hashTable, twoSum } from './hashing.js'

const run = (generator, input) => buildRun(generator(input)).snapshots
const contents = (snapshot) => snapshot.data.buckets.map((chain) => chain.map((n) => n.value))

test('the bucket is always in range, for negative keys too', () => {
  expect([0, 7, 10, -1, -7, -999].map(hash)).toEqual([0, 0, 3, 6, 0, 2])
})

describe('hash table', () => {
  test.each(structureInputs['hash-operations'].presets)('matches a Set on the $name preset', ({ id }) => {
    const { value } = defaultInput('hash-operations', id)
    const reference = new Set()
    for (const { op, value: key } of value) {
      if (op === 'insert') reference.add(key)
      if (op === 'remove') reference.delete(key)
    }
    const last = run(hashTable, value).at(-1)
    expect(contents(last).flat().sort((a, b) => a - b)).toEqual([...reference].sort((a, b) => a - b))
    contents(last).forEach((chain, b) => chain.forEach((key) => expect(hash(key)).toBe(b)))
  })

  test('counts a collision and the comparisons along a chain', () => {
    const { value } = structureInputs['hash-operations'].parse({ operations: 'insert 3, insert 10, find 10' })
    // 10 collides with 3, compares once on the way in; find compares both.
    expect(run(hashTable, value).at(-1).metrics).toEqual({ comparisons: 3, collisions: 1 })
  })

  test('keeps one copy of a repeated key, and survives an empty run', () => {
    const { value } = structureInputs['hash-operations'].parse({ operations: 'insert 3, insert 3, remove 9' })
    expect(contents(run(hashTable, value).at(-1))[3]).toEqual([3])
    expect(run(hashTable, [])).toHaveLength(1)
  })
})

describe('Two Sum', () => {
  /** The first i that completes a pair with an earlier j, by trying every pair. */
  function reference(values, target) {
    for (let i = 0; i < values.length; i++) {
      for (let j = 0; j < i; j++) if (values[i] + values[j] === target) return [values[j], values[i]]
    }
    return null
  }
  const found = (snapshots) => {
    const last = snapshots.at(-1)
    const ids = last.highlights.find((h) => h.role === 'found')?.ids ?? []
    return ids.length === 0 ? null : ids.slice(0, 2).map((id) => last.data.row.find((n) => n.id === id).value)
  }

  test.each([
    [[2, 7, 11, 15], 9],
    [[3, 3], 6],
    [[3, 2, 4], 6],
    [[1, 2, 3], 100],
    [[5], 10],
    [[], 0],
    [[-3, 4, 3, 90], 0],
    [[0, 7, 14, 21, 28], 49],
  ])('agrees with trying every pair on %j, target %i', (values, target) => {
    const snapshots = run(twoSum, { values, target })
    expect(found(snapshots)).toEqual(reference(values, target))
    expect(snapshots.map((s) => s.done).indexOf(true)).toBe(snapshots.length - 1)
  })

  test('never pairs a value with itself', () => {
    expect(found(run(twoSum, { values: [5, 1], target: 10 }))).toBeNull()
  })

  test.each([
    [{ values: '1 2 3', target: '' }, 'target'],
    [{ values: 'x', target: '3' }, 'values'],
    [{ values: Array(13).fill(1).join(' '), target: '2' }, 'values'],
  ])('rejects %j', (fields, name) => {
    expect(structureInputs['two-sum'].parse(fields).errors[name]).toMatch(/\S/)
  })
})
