import { expect, test } from 'vitest'
import { pickExample, suggest } from './patternHint.js'
import { patterns } from './patterns.js'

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

// Our own wording of the problem.
const container =
  'Each number is the height of a wall. Pick two lines that form a container with the x-axis. Return the maximum water it can hold.'

test.each([
  [container, 'two-pointers'],
  ['Is this word a palindrome?', 'two-pointers'],
  ['Find the best subarray of size k.', 'sliding-window'],
  ['Count the ways to reach the top.', 'dp'],
  ['You can climb one or two stairs.', 'dp'],
  ['Find the longest common subsequence.', 'dp'],
])('weighted: %s', (text, first) => {
  expect(suggest(text)[0]).toBe(first)
})

test('maximum or minimum alone suggests nothing, but breaks a tie', () => {
  expect(suggest('Return the maximum value.')).toEqual([])
  expect(suggest('Return the minimum value.')).toEqual([])
  // Sliding window and DP score the same on the phrases alone.
  expect(suggest('substring or climb')[0]).toBe('sliding-window')
  expect(suggest('maximum substring or climb')[0]).toBe('dp')
})

test.each([
  [container, 'Container with most water', false],
  ['Find a pair in a sorted array.', 'Sorted pair sum', false],
  ['Check a palindrome.', 'Sorted pair sum', true],
])('example for: %s', (text, name, generic) => {
  const picked = pickExample(patterns.find((p) => p.id === 'two-pointers'), text)
  expect([picked.example.name, picked.generic]).toEqual([name, generic])
})

// One problem per example, in our own words.
test.each([
  ['two-pointers', 'Find a pair in a sorted array that reaches a target.', 'Sorted pair sum'],
  ['two-pointers', container, 'Container with most water'],
  ['dp', 'How many ways can you climb the stairs?', 'Climbing stairs'],
  ['stack', 'Find the next greater value for each item.', 'Next greater number'],
  ['bfs-dfs', 'Find the shortest path between two places.', 'Shortest route in a graph'],
  ['prefix-sum', 'Answer many range sum questions.', 'Totals of a stretch'],
  ['sliding-window', 'Length of the longest substring without repeating characters.', 'Longest Substring Without Repeating Characters'],
  ['hash-map', 'Two sum: return the indices of two numbers that add up to the target.', 'Two Sum'],
  ['binary-search', 'A sorted array was rotated at a pivot. Search it for a target.', 'Search in Rotated Sorted Array'],
  ['stack', 'Check the brackets: is this string of parentheses valid?', 'Valid Parentheses'],
  ['prefix-sum', 'Count each subarray whose sum equals k.', 'Subarray Sum Equals K'],
  ['dp', 'A robber cannot rob two adjacent houses. How much can be taken?', 'House Robber'],
  ['bfs-dfs', 'Count the islands in a grid of land and water.', 'Number of Islands'],
])('%s: %s', (id, text, name) => {
  const picked = pickExample(patterns.find((p) => p.id === id), text)
  expect([picked.example.name, picked.generic]).toEqual([name, false])
})

test.each(patterns)('$id falls back to its first example', (p) => {
  expect(pickExample(p, 'Nothing to go on.')).toEqual({ example: p.examples[0], generic: true })
})
