import { expect, test } from 'vitest'
import { algorithms } from '../engine/registry.js'
import { filterAlgorithms } from './filterAlgorithms.js'

const ids = (query, category) => filterAlgorithms(algorithms, query, category).map((a) => a.id)

test('no search and "all" keeps every algorithm', () => {
  expect(ids('', 'all')).toHaveLength(6)
})

test('filters by category', () => {
  expect(ids('', 'sorting')).toEqual(['bubble', 'insertion', 'merge', 'quick'])
  expect(ids('', 'searching')).toEqual(['binary-search'])
  expect(ids('', 'array')).toEqual(['kadane'])
})

test('searches names and summaries, ignoring case and outer spaces', () => {
  expect(ids('  MERGE ', 'all')).toEqual(['merge'])
  expect(ids('pivot', 'all')).toEqual(['quick'])
})

test('search and category apply together, and may match nothing', () => {
  expect(ids('sort', 'searching')).toEqual(['binary-search'])
  expect(ids('pivot', 'array')).toEqual([])
})
