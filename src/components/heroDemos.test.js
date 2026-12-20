import { expect, test } from 'vitest'
import { assignIds, barRoles, DEMOS, demoInput, demoRun, shuffle, stepText, VALUES } from './heroDemos.js'

test('there are the five demos, and Bubble Sort opens on the guide values', () => {
  expect(DEMOS.map((d) => d.label)).toEqual(['Bubble', 'Quick', 'Merge', 'Binary Search', 'Tree Traversal'])
  expect(demoInput('bubble', null, 12).values).toEqual(VALUES)
  expect(demoInput('bubble', null, 8).values).toHaveLength(8)
  const run = demoRun('bubble', demoInput('bubble', [46, 31], 2))
  expect(run.map(stepText).slice(0, 2)).toEqual(['Comparing 46 and 31', 'Swapping 31 and 46'])
})

test.each(['bubble', 'quick', 'merge'])('%s ends sorted', (id) => {
  const last = demoRun(id, demoInput(id, shuffle(VALUES), 12)).at(-1)
  expect(last.array).toEqual([...VALUES].sort((a, b) => a - b))
})

test('Binary Search gets sorted values and a target that is there, and dims what it drops', () => {
  for (const values of [null, shuffle(VALUES)]) {
    const input = demoInput('binary-search', values, 12)
    expect(input.values).toEqual([...input.values].sort((a, b) => a - b))
    expect(input.values).toContain(input.target)
    const run = demoRun('binary-search', input)
    expect(run.at(-1).highlights.some((h) => h.role === 'found')).toBe(true)
  }
  const run = demoRun('binary-search', demoInput('binary-search', null, 12))
  expect(run.some((s) => barRoles(s).includes('dim'))).toBe(true)
  expect(run.every((s) => barRoles(s).includes('champagne'))).toBe(true)
})

test('Tree Traversal visits every node', () => {
  const run = demoRun('tree-traversals', demoInput('tree-traversals', null, 12))
  expect(run.at(-1).data.out).toHaveLength(7)
})

test.each(['bubble', 'quick', 'merge'])('ids stay a permutation through every step of %s', (id) => {
  const input = demoInput(id, null, 12)
  let before = null
  for (const { array } of demoRun(id, input)) {
    const ids = assignIds(before, array)
    expect([...ids].sort((a, b) => a - b)).toEqual(array.map((_, i) => i))
    before = { ids, values: array }
  }
})

test('a swapped value takes its id with it', () => {
  expect(assignIds({ ids: [0, 1, 2], values: [5, 3, 9] }, [3, 5, 9])).toEqual([1, 0, 2])
})
