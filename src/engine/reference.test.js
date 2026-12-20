import { describe, expect, test } from 'vitest'
import { buildRun } from './buildRun.js'
import { algorithms } from './registry.js'

// Every run is compared with a plain reference loop, on the same 150 arrays every time.
let seed = 20261220
const random = (min, max) => {
  seed = (seed * 48271) % 2147483647
  return min + (seed % (max - min + 1))
}
const arrays = Array.from({ length: 150 }, () => Array.from({ length: random(2, 18) }, () => random(-99, 99)))
const last = (id, values, target) =>
  buildRun(algorithms.find((a) => a.id === id).run(values, target)).snapshots.at(-1)

const ascending = (values) => [...values].sort((a, b) => a - b)
function bestSum(values) {
  let best = -Infinity
  for (let from = 0; from < values.length; from++) {
    let sum = 0
    for (let to = from; to < values.length; to++) best = Math.max(best, (sum += values[to]))
  }
  return best
}

test.each(['bubble', 'insertion', 'selection', 'merge', 'quick', 'heap-sort'])('%s sorts as the reference does', (id) => {
  for (const values of arrays) expect(last(id, values).array, values.join(' ')).toEqual(ascending(values))
})

test('Binary Search finds what is there and nothing else', () => {
  for (const [i, values] of arrays.entries()) {
    const target = i % 2 ? values[random(0, values.length - 1)] : random(-99, 99)
    const { array, highlights } = last('binary-search', values, target)
    const found = highlights.find((h) => h.role === 'found')
    expect(Boolean(found), `${target} in ${values}`).toBe(values.includes(target))
    if (found) expect(array[found.indices[0]]).toBe(target)
  }
})

test('Kadane’s best sum is the largest of any run of neighbours', () => {
  for (const values of arrays) expect(last('kadane', values).metrics.bestSum, values.join(' ')).toBe(bestSum(values))
})

describe('the guide’s two cases', () => {
  test('all values negative', () => expect(last('kadane', [-8, -3, -5]).metrics.bestSum).toBe(-3))
  test('a search for 7 in 1, 2, 3', () => {
    expect(last('binary-search', [1, 2, 3], 7).highlights.some((h) => h.role === 'found')).toBe(false)
  })
})
