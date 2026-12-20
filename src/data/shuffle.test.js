import { expect, test } from 'vitest'
import { FEATURED, featuredFirst } from './featured.js'
import { randomSearch, shuffled } from './shuffle.js'

test('a shuffle keeps the values and leaves the input alone', () => {
  const values = [3, 1, 2, 2]
  expect(shuffled(values, () => 0).sort()).toEqual([1, 2, 2, 3])
  expect(shuffled(values, () => 0)).not.toEqual(values)
  expect(values).toEqual([3, 1, 2, 2])
})

test('a random search looks for a value that is there', () => {
  for (let i = 0; i < 20; i++) {
    const { values, target } = randomSearch()
    expect(values).toContain(target)
  }
})

test('the guide’s eight come first', () => {
  const ids = featuredFirst([{ id: 'stack' }, { id: 'kadane' }, { id: 'bubble' }, { id: 'queue' }]).map((e) => e.id)
  expect(ids).toEqual(['bubble', 'kadane', 'stack', 'queue'])
  expect(FEATURED).toHaveLength(8)
})
