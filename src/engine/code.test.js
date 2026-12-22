import { describe, expect, test } from 'vitest'
import { LANGUAGES } from '../data/codeLanguages.js'
import { codeLineFor } from './codeLine.js'
import { algorithms } from './registry.js'

const WITH_CODE = ['bubble', 'insertion', 'merge', 'quick', 'binary-search', 'kadane']
const entries = WITH_CODE.map((id) => algorithms.find((a) => a.id === id))

test('the six featured algorithms, and only they, have real code', () => {
  expect(algorithms.filter((a) => a.code).map((a) => a.id)).toEqual(WITH_CODE)
})

describe.each(entries)('real code of $id', (entry) => {
  test.each(LANGUAGES)('$label has a source and a line map that fit it', ({ id }) => {
    const code = entry.code[id]
    expect(code, `${entry.id} has no ${id}`).toBeDefined()
    const lines = code.source.split('\n')
    expect(lines.length).toBeGreaterThan(3)
    // One map item for each pseudocode line, so that any step can be looked up.
    expect(code.map).toHaveLength(entry.pseudocode.length)
    for (const index of code.map) {
      if (index === null) continue
      expect(Number.isInteger(index)).toBe(true)
      expect(index).toBeGreaterThanOrEqual(0)
      expect(index).toBeLessThan(lines.length)
    }
    expect(code.map.some((index) => index !== null)).toBe(true)
  })
})

describe('codeLineFor', () => {
  const code = { source: 'a\nb\nc\nd', map: [null, 1, null, 3, null] }

  test('gives the mapped line', () => {
    expect(codeLineFor(code, 1)).toBe(1)
    expect(codeLineFor(code, 3)).toBe(3)
  })

  test('with no match, takes the nearest line before, else the nearest after', () => {
    expect(codeLineFor(code, 2)).toBe(1)
    expect(codeLineFor(code, 4)).toBe(3)
    expect(codeLineFor(code, 0)).toBe(1)
  })

  test('never throws on a missing or broken map', () => {
    expect(codeLineFor(undefined, 2)).toBeNull()
    expect(codeLineFor({ source: 'a' }, 0)).toBeNull()
    expect(codeLineFor({ source: 'a', map: [] }, 0)).toBeNull()
    expect(codeLineFor({ source: 'a\nb', map: [9, -1, 'x', 1.5] }, 1)).toBeNull()
    expect(codeLineFor(code, undefined)).toBeNull()
    expect(codeLineFor(code, null)).toBeNull()
    expect(codeLineFor(code, 99)).toBe(3)
  })
})

// The JavaScript samples are run, so that a typo in one cannot hide behind the highlighting.
describe('the JavaScript samples compute the right answer', () => {
  const load = (id, name) => new Function(`${entries.find((e) => e.id === id).code.js.source}\nreturn ${name}`)()
  const arrays = [[5, 2, 9, 1, 5, 6], [3, 3, 3], [1], [], [4, -7, 0, 12, -3, 8, 8, 2], [9, 8, 7, 6, 5, 4, 3, 2, 1]]
  const ascending = (a) => [...a].sort((x, y) => x - y)

  test.each([['bubble', 'bubbleSort'], ['insertion', 'insertionSort'], ['merge', 'mergeSort'], ['quick', 'quickSort']])(
    '%s sorts in place',
    (id, name) => {
      const sort = load(id, name)
      for (const values of arrays) {
        const copy = [...values]
        sort(copy)
        expect(copy).toEqual(ascending(values))
      }
    },
  )

  test('binary search finds a value or returns -1', () => {
    const search = load('binary-search', 'binarySearch')
    const sorted = [-4, 0, 3, 7, 11, 15, 22]
    for (const [i, value] of sorted.entries()) expect(search(sorted, value)).toBe(i)
    expect(search(sorted, 5)).toBe(-1)
    expect(search([], 1)).toBe(-1)
  })

  test('kadane finds the largest run sum', () => {
    const best = load('kadane', 'maxSubarray')
    expect(best([-2, 1, -3, 4, -1, 2, 1, -5, 4])).toBe(6)
    expect(best([-3, -1, -2])).toBe(-1)
    expect(best([5])).toBe(5)
  })
})
