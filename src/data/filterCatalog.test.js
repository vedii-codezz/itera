import { expect, test } from 'vitest'
import { catalog } from './catalog.js'
import { filterCatalog } from './filterCatalog.js'

const ids = (filters) => filterCatalog(catalog, filters).map((e) => e.id)

test('no filter keeps every entry once, visualized first', () => {
  const all = ids({})
  expect(all).toHaveLength(catalog.length)
  expect(new Set(all).size).toBe(catalog.length)
  expect(filterCatalog(catalog, {})[0].status).toBe('visualized')
})

test('filters by category, counting entries that also belong to it', () => {
  expect(ids({ category: 'Divide and conquer' })).toEqual(expect.arrayContaining(['merge', 'quickselect', 'closest-pair']))
  expect(ids({ category: 'Linear data structures', subcategory: 'Stack' }).sort()).toEqual(['monotonic-stack', 'stack'])
})

test('search, category and status apply together, and may match nothing', () => {
  expect(ids({ query: '  MERGE sort ' })).toContain('merge')
  expect(ids({ category: 'Sorting', status: 'visualized' })).toEqual(['bubble', 'selection', 'insertion', 'merge', 'quick', 'heap-sort', 'counting-sort'])
  expect(ids({ query: 'pivot', category: 'Greedy' })).toEqual([])
})
