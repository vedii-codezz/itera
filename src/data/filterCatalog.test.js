import { expect, test } from 'vitest'
import { catalog, findEntry } from './catalog.js'
import { FEATURED } from './featured.js'
import { filterCatalog } from './filterCatalog.js'
import { patterns } from './patterns.js'
import { destination, PATTERN_CARDS, shelf } from './shelf.js'

const ids = (filters) => filterCatalog(catalog, filters).map((e) => e.id)

test('no filter keeps every entry once, the guide’s eight first', () => {
  const all = ids({})
  expect(all).toHaveLength(catalog.length)
  expect(new Set(all).size).toBe(catalog.length)
  expect(all.slice(0, 8)).toEqual(FEATURED)
})

test('the guide’s filters shelve the catalog', () => {
  expect(ids({ filter: 'Searching' })).toContain('binary-search')
  expect(ids({ filter: 'Arrays' })).toContain('kadane')
  expect(ids({ filter: 'Arrays' })).not.toContain('two-pointers')
  expect(ids({ filter: 'Patterns' }).sort()).toEqual(Object.keys(PATTERN_CARDS).sort())
})

test('search matches name, category and ID inside the filter', () => {
  expect(ids({ query: '  MERGE sort ' })).toContain('merge')
  expect(ids({ query: 'heap-sort' })).toEqual(['heap-sort'])
  expect(ids({ query: 'arrays', filter: 'All' })).toContain('kadane')
  expect(ids({ query: 'merge', filter: 'Searching' })).toEqual([])
})

test('Saved holds what is bookmarked, and may be empty', () => {
  expect(ids({ filter: 'Saved' })).toEqual([])
  expect(ids({ filter: 'Saved', saved: ['prim', 'merge', 'gone'] })).toEqual(['merge', 'prim'])
  expect(ids({ filter: 'Saved', saved: ['prim', 'merge'], query: 'prim' })).toEqual(['prim'])
})

test('every card leads somewhere that exists', () => {
  expect(destination(findEntry('merge'))).toBe('/visualizer/merge')
  expect(destination(findEntry('prim'))).toBe('/library/prim')
  expect(destination(findEntry('monotonic-stack'))).toBe('/sketch?pattern=stack')
  for (const [id, pattern] of Object.entries(PATTERN_CARDS)) {
    expect(shelf(findEntry(id))).toBe('Patterns')
    expect(patterns.map((p) => p.id)).toContain(pattern)
  }
})
