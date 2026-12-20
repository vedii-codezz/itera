import { describe, expect, test } from 'vitest'
import { WALKS } from '../data/walks.js'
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

// The four patterns of the Approach Sketch, against the plainest loops that could work.
test('Two Pointers finds a pair exactly when one exists', () => {
  for (const [i, values] of arrays.entries()) {
    const target = i % 2 ? values[0] + values[1] : random(-99, 99)
    const sorted = ascending(values)
    const exists = sorted.some((a, x) => sorted.some((b, y) => y > x && a + b === target))
    const { answer } = WALKS['two-pointers'].run({ values, target })
    expect(answer !== null, `${target} in ${values}`).toBe(exists)
    if (answer) expect(sorted[answer[0]] + sorted[answer[1]]).toBe(target)
  }
})

test('Sliding Window keeps the largest sum of its width', () => {
  for (const values of arrays) {
    const width = random(1, values.length)
    let best = -Infinity
    for (let from = 0; from + width <= values.length; from++) {
      best = Math.max(best, values.slice(from, from + width).reduce((a, b) => a + b))
    }
    expect(WALKS['sliding-window'].run({ values, width }).answer.sum, `${width} of ${values}`).toBe(best)
  }
})

test('Prefix Sum answers as adding the range does', () => {
  for (const values of arrays) {
    const from = random(0, values.length - 1)
    const to = random(from, values.length - 1)
    let total = 0
    for (let i = from; i <= to; i++) total += values[i]
    expect(WALKS['prefix-sum'].run({ values, from, to }).answer, `${from}..${to} of ${values}`).toBe(total)
  }
})

test('Monotonic Stack gives the next greater value of each', () => {
  for (const values of arrays) {
    const next = values.map((value, i) => values.slice(i + 1).find((other) => other > value) ?? '-')
    expect(WALKS.stack.run({ values }).answer, values.join(' ')).toEqual(next)
  }
})

describe('the guide’s two cases', () => {
  test('all values negative', () => expect(last('kadane', [-8, -3, -5]).metrics.bestSum).toBe(-3))
  test('a search for 7 in 1, 2, 3', () => {
    expect(last('binary-search', [1, 2, 3], 7).highlights.some((h) => h.role === 'found')).toBe(false)
  })
})
