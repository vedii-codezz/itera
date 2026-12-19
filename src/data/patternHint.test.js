import { expect, test } from 'vitest'
import { suggest } from './patternHint.js'

test.each([
  ['Given a SORTED array, find two values.', 'two-pointers'],
  ['Return the longest substring without repeats.', 'sliding-window'],
  ['Count the subarrays of a list.', 'sliding-window'],
  ['Solve two sum for these numbers.', 'hash-map'],
  ['Find the shortest path across a map.', 'bfs-dfs'],
  ['How many subarrays have a subarray sum equals k?', 'prefix-sum'],
])('%s', (text, first) => {
  expect(suggest(text)[0]).toBe(first)
})

test('suggests nothing for empty or unrelated text, and matches whole words only', () => {
  expect(suggest('')).toEqual([])
  expect(suggest('Repair the unsorted shelf.')).toEqual([])
})

test('suggests at most two patterns', () => {
  expect(suggest('sorted array, substring, subarray, two sum, shortest path, stack').length).toBeLessThanOrEqual(2)
})
