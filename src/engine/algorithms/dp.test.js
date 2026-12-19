import { describe, expect, test } from 'vitest'
import { structureInputs } from '../../data/structureInputs.js'
import { buildRun } from '../buildRun.js'
import { fibonacci, knapsack, lcs } from './dp.js'

const run = (generator, input) => buildRun(generator(input)).snapshots
const last = (generator, input) => run(generator, input).at(-1)

test.each([0, 1, 2, 7, 15])('Fibonacci of %i matches the recurrence', (n) => {
  const f = (i) => (i < 2 ? i : f(i - 1) + f(i - 2))
  const end = last(fibonacci, { n })
  expect(end.data.cells[0]).toEqual(Array.from({ length: n + 1 }, (_, i) => f(i)))
  expect(end.metrics).toEqual({ additions: Math.max(n - 1, 0), cells: n + 1 })
})

/** The best value over every subset. */
function bestSubset(items, capacity) {
  let best = 0
  for (let set = 0; set < 1 << items.length; set++) {
    const chosen = items.filter((_, i) => set & (1 << i))
    if (chosen.reduce((s, x) => s + x.weight, 0) <= capacity) {
      best = Math.max(best, chosen.reduce((s, x) => s + x.value, 0))
    }
  }
  return best
}

describe('0/1 knapsack', () => {
  const cases = structureInputs.knapsack.presets.map((p) => [p.name, structureInputs.knapsack.parse(p.fields).value])

  test.each([...cases, ['no items', { items: [], capacity: 5 }], ['nothing fits', { items: [{ weight: 9, value: 9 }], capacity: 3 }]])(
    'agrees with trying every subset: %s',
    (_, input) => {
      const end = last(knapsack, input)
      expect(end.data.cells.at(-1).at(-1)).toBe(bestSubset(input.items, input.capacity))
      expect(end.done).toBe(true)
    },
  )
})

/** The plain recursive definition. */
function length(a, b, memo = new Map()) {
  if (!a || !b) return 0
  const key = `${a}|${b}`
  if (!memo.has(key)) {
    memo.set(
      key,
      a[0] === b[0] ? 1 + length(a.slice(1), b.slice(1), memo) : Math.max(length(a.slice(1), b, memo), length(a, b.slice(1), memo)),
    )
  }
  return memo.get(key)
}

/** Whether the letters of `part` appear in `word` in order. */
const inOrder = (part, word) => [...word].reduce((at, c) => (c === part[at] ? at + 1 : at), 0) === part.length

test.each([
  ['stone', 'longest'],
  ['abc', 'abc'],
  ['abc', 'xyz'],
  ['aaaa', 'aa'],
  ['', 'abc'],
  ['abcdefghijkl', 'lkjihgfedcba'],
])('LCS of "%s" and "%s"', (first, second) => {
  const end = last(lcs, { first, second })
  expect(end.data.cells.at(-1).at(-1)).toBe(length(first, second))
  const common = end.explanation.match(/"(.*)"/)?.[1] ?? ''
  expect(common).toHaveLength(length(first, second))
  expect(inOrder(common, first) && inOrder(common, second)).toBe(true)
})

test('the largest inputs stay within the cap, with frozen, repeatable snapshots', () => {
  for (const [kind, generator] of [['fibonacci', fibonacci], ['knapsack', knapsack], ['lcs', lcs]]) {
    const { fields } = structureInputs[kind].presets.find((p) => p.id === 'largest')
    const { value } = structureInputs[kind].parse(fields)
    const { snapshots, truncated } = buildRun(generator(value))
    expect(truncated, kind).toBe(false)
    expect(snapshots).toEqual(run(generator, value))
    expect(snapshots.every((s) => Object.isFrozen(s.data.cells))).toBe(true)
  }
})

test.each([
  ['fibonacci', { n: '16' }, 'n'],
  ['fibonacci', { n: '-1' }, 'n'],
  ['fibonacci', { n: 'x' }, 'n'],
  ['knapsack', { items: '', capacity: '5' }, 'items'],
  ['knapsack', { items: '3', capacity: '5' }, 'items'],
  ['knapsack', { items: '13:1', capacity: '5' }, 'items'],
  ['knapsack', { items: '1:31', capacity: '5' }, 'items'],
  ['knapsack', { items: Array(9).fill('1:1').join(','), capacity: '5' }, 'items'],
  ['knapsack', { items: '1:1', capacity: '13' }, 'capacity'],
  ['lcs', { first: '', second: 'a' }, 'first'],
  ['lcs', { first: 'a', second: 'a'.repeat(13) }, 'second'],
  ['lcs', { first: 'a b', second: 'a' }, 'first'],
])('%s rejects %j', (kind, fields, name) => {
  expect(structureInputs[kind].parse(fields).errors[name]).toMatch(/\S/)
})
